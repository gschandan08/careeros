import { CAREER_TRACKS, DEFAULT_LEARNING_MODULES, TRACK_MILESTONES } from '../../data/demoPersona';
import { guidanceAgentFallback, guidanceDiscoveryFallback, guidanceRoadmapFallback, guidanceSkillGapFallback } from './guidanceFallbacks';
import { guidanceContext, guidanceEvidenceRefs, rankedCandidates, selectedEducationRoute, usesGuidance } from './guidanceContext';
import type { CareerDNA, CareerTrack, MilestonePhase } from '../../types/career';
import {
  computeCareerReadiness,
  computeTrackSuitabilities,
  estimateWeeksToComplete,
  findMatchingSkillProficiency,
  getSuggestedProjectIdeas,
} from '../../utils/careerCalculations';
import { adaptCareerDNA } from './careerDnaAdapter';
import {
  agentEvidenceRefs,
  type AgentAvailableEvidence,
  buildCareerAgentInput,
  buildDiscoveryInput,
  buildOpportunityMatcherInput,
  buildRoadmapInput,
  buildSkillGapInput,
  discoveryEvidencePaths,
  evidenceReferenceIds,
} from './catalogs';
import type {
  AdaptiveRoadmapResult,
  AgentIntent,
  AgentSafetyFlag,
  CareerAgentResult,
  CareerDiscoveryResult,
  CareerDnaV1,
  EngineRun,
  OpportunityInputRecord,
  OpportunityMatcherResult,
  SkillGapResult,
} from './types';
import {
  evaluateHardEligibility,
  isRecord,
  validateAdaptiveRoadmapResult,
  validateCareerAgentResult,
  validateCareerDiscoveryResult,
  validateGuidanceGrounding,
  validateOpportunityMatcherResult,
  validateSkillGapResult,
} from './validation';

const skillKey = (value: string) => value.trim().toLocaleLowerCase();

function targetTrack(dna: CareerDNA): CareerTrack {
  return CAREER_TRACKS.find((track) => track.id === dna.targetTrackId) ?? CAREER_TRACKS[0];
}

function skillGapFallback(dna: CareerDNA): SkillGapResult {
  if (usesGuidance(dna)) return guidanceSkillGapFallback(dna);
  const track = targetTrack(dna);
  const gaps = track.requiredSkills.map((requirement) => {
    const skill = dna.skills.find((item) => skillKey(item.name) === skillKey(requirement.name));
    const projectRefs = dna.projects
      .filter((project) => project.skillsDemonstrated.some((name) => skillKey(name) === skillKey(requirement.name)))
      .map((project) => `projects[${project.id}]`);
    const evidenceRefs = [
      ...(skill ? [`skills[${skill.id}]`] : []),
      ...projectRefs,
    ];
    const current = skill?.proficiency ?? null;
    const evidenceStatus = skill ? 'known' : projectRefs.length > 0 ? 'partial' : 'unknown';
    const priority = requirement.weight >= 0.2 ? 'critical' : 'high';
    const module = DEFAULT_LEARNING_MODULES.find((item) => skillKey(item.skillName) === skillKey(requirement.name));
    const action = current === null
      ? `Run a short baseline exercise for ${requirement.name}, save the output or test results, and update your Career DNA after you review it.`
      : `Build one small, testable artifact for ${requirement.name}; record the repo or result as evidence rather than relying only on the self-reported slider.`;
    return {
      skill_name: requirement.name,
      evidence_status: evidenceStatus as 'known' | 'partial' | 'unknown',
      current_proficiency: current,
      target_proficiency: requirement.targetProficiency,
      gap_points: current === null ? null : Math.max(0, requirement.targetProficiency - current),
      priority: priority as 'critical' | 'high',
      rationale: skill
        ? `${current}% is a self-reported value against the supplied ${requirement.targetProficiency}% track target; it is not an independent assessment.`
        : projectRefs.length > 0
          ? `A linked project mentions this skill, but no proficiency assessment is recorded; project mention alone does not establish mastery.`
          : `No skill record or linked project evidence was found. This is unknown, not evidence of zero ability.`,
      evidence_refs: evidenceRefs,
      recommended_action: action,
      estimated_hours: module?.estimatedHours ?? null,
      confidence: 'low' as const,
    };
  });
  const knownCount = gaps.filter((item) => item.current_proficiency !== null).length;
  return {
    engine: 'skill_gap.v1',
    target_id: track.id,
    overall_status: knownCount === gaps.length ? 'analyzable' : 'partial_data',
    coverage_percent: null,
    gaps,
    top_priorities: [...gaps]
      .sort((a, b) => (a.current_proficiency === null ? -1 : 0) - (b.current_proficiency === null ? -1 : 0) ||
        (targetTrack(dna).requiredSkills.find((r) => r.name === b.skill_name)?.weight ?? 0) -
        (targetTrack(dna).requiredSkills.find((r) => r.name === a.skill_name)?.weight ?? 0))
      .slice(0, 3)
      .map((item) => item.skill_name),
    caveats: [
      'Fallback analysis uses exact skill-name matches; it does not infer proficiency from a project title.',
      'Proficiency values are self-reported and are not an objective readiness or employability score.',
      'Coverage is left uncalculated because the available values do not establish an independently assessed target coverage.',
    ],
  };
}

function discoveryFallback(dna: CareerDNA): CareerDiscoveryResult {
  if (usesGuidance(dna)) return guidanceDiscoveryFallback(dna);
  const terms = [...dna.interests, dna.primaryGoal].filter(Boolean).map(skillKey);
  const hasSignals = terms.length > 0 || dna.skills.length > 0 || dna.projects.length > 0;
  if (!hasSignals) {
    return {
      engine: 'career_discovery.v1',
      status: 'needs_more_data',
      profile_completeness: 0,
      recommendations: [],
      clarifying_questions: [
        'Which kind of work sounds most interesting: building interfaces, APIs and data, AI applications, or cloud infrastructure?',
        'What is one class, project, or task you have enjoyed enough to do again?',
      ],
      summary: 'There is not enough career-related signal for a grounded shortlist yet. Answer a question or add an interest, skill, or project to Career DNA.',
    };
  }
  const recommendations = CAREER_TRACKS.map((track) => {
    const interestMatches = track.idealForInterests.filter((interest) => terms.some((term) => term.includes(skillKey(interest)) || skillKey(interest).includes(term)));
    const goalMatch = terms.some((term) => term.includes(skillKey(track.title)) || skillKey(track.title).includes(term));
    const matchedSkills = dna.skills.filter((skill) => track.requiredSkills.some((required) => skillKey(required.name) === skillKey(skill.name)));
    const targetMatch = dna.targetTrackId === track.id;
    const evidenceRefs = [
      ...(dna.primaryGoal ? ['career_intent.primary_goal'] : []),
      ...(dna.interests.length > 0 ? ['career_intent.interests'] : []),
      ...matchedSkills.map((skill) => `skills[${skill.id}]`),
      ...(targetMatch ? ['career_intent.target_track_id'] : []),
    ];
    const rawScore = 42 + interestMatches.length * 10 + (goalMatch ? 12 : 0) + matchedSkills.length * 4 + (targetMatch ? 6 : 0);
    const score = Math.min(82, rawScore);
    const missingSkills = track.requiredSkills
      .filter((required) => !dna.skills.some((skill) => skillKey(skill.name) === skillKey(required.name)))
      .slice(0, 3)
      .map((required) => required.name);
    const evidenceStrength = interestMatches.length + Number(goalMatch) + matchedSkills.length + Number(targetMatch);
    return {
      track_id: track.id,
      rank: 0,
      fit_score: score,
      confidence: (evidenceStrength > 2 ? 'medium' : 'low') as 'low' | 'medium',
      fit_summary: targetMatch
        ? `${track.title} remains your selected target. The shortlist is a direction hypothesis based on the supplied profile, not a validated fit assessment.`
        : interestMatches.length > 0
          ? `${track.title} overlaps with your stated interest(s): ${interestMatches.join(', ')}. Use a short project experiment to test whether the day-to-day work appeals to you.`
          : `${track.title} has some overlap with the supplied skills, but your profile does not state it as a goal; treat it as an option to explore.`,
      strengths: [
        ...(interestMatches.length ? [`Interest overlap: ${interestMatches.join(', ')}`] : []),
        ...(matchedSkills.length ? [`Recorded skills: ${matchedSkills.map((skill) => skill.name).join(', ')}`] : []),
        ...(targetMatch ? ['Currently selected Career DNA direction'] : []),
      ],
      unknowns: missingSkills.length ? [`No recorded proficiency for: ${missingSkills.join(', ')}`] : ['No independent skills assessment is available.'],
      experiment: `Try a small ${track.title.toLocaleLowerCase()} task from the existing track outcomes, then note what felt engaging and what was difficult.`,
      evidence_refs: evidenceRefs,
    };
  }).sort((a, b) => b.fit_score - a.fit_score || a.track_id.localeCompare(b.track_id)).slice(0, 3)
    .map((item, index) => ({ ...item, rank: index + 1 }));
  const completeness = Math.min(100, Math.round((Number(Boolean(dna.primaryGoal)) + Number(dna.interests.length > 0) + Number(dna.skills.length > 0) + Number(dna.projects.length > 0)) * 25));
  return {
    engine: 'career_discovery.v1',
    status: 'ok',
    profile_completeness: completeness,
    recommendations,
    clarifying_questions: ['Would you rather spend most of a project on APIs and data, visible interfaces, AI workflows, or deployment and reliability?'],
    summary: 'This fallback uses only recorded interests, skills, projects, and the selected target. Scores are heuristic comparisons among the four existing tracks, not probabilities or validated assessments.',
  };
}

function roadmapFallback(dna: CareerDNA): AdaptiveRoadmapResult {
  if (usesGuidance(dna)) return guidanceRoadmapFallback(dna);
  const track = targetTrack(dna);
  const templates = TRACK_MILESTONES[track.id] ?? TRACK_MILESTONES['backend-engineering'];
  const snapshot = adaptCareerDNA(dna);
  const capacity = snapshot.constraints.weekly_hours_override ??
    (snapshot.constraints.daily_study_hours === null ? null : snapshot.constraints.daily_study_hours * 5);
  if (capacity === null || capacity <= 0) {
    return {
      engine: 'roadmap_architect.v1', status: 'needs_more_data', track_id: track.id,
      planning_assumptions: [capacity === null ? 'Weekly study capacity is not recorded, so no schedule is assumed.' : 'No positive weekly study capacity is recorded, so a workload schedule is not generated.', 'A 15% review and debugging buffer is reserved inside any future estimated total.'],
      estimated_total_hours: 0, estimated_duration_weeks: null, date_feasibility: snapshot.constraints.target_date ? 'not_feasible' : 'no_target_date',
      milestones: [], tradeoffs: ['Set a realistic weekly study-hour budget before generating a timeline.'], first_week_plan: [],
    };
  }
  let currentWeek = 1;
  const milestones = templates.map((template, index) => {
    const hours = Number((template.estimatedHours * 1.15).toFixed(1));
    const duration = Math.max(1, Math.ceil(hours / capacity));
    const existing = dna.milestones.find((item) => skillKey(item.title) === skillKey(template.title));
    const start = currentWeek;
    const end = start + duration - 1;
    currentWeek = end + 1;
    return {
      id: `fallback-${track.id}-${index + 1}`,
      phase: template.phase as MilestonePhase,
      title: template.title,
      description: template.description,
      target_week_start: start,
      target_week_end: end,
      estimated_hours: hours,
      linked_skills: [...template.linkedSkills],
      completion_check: `Produce a small, reviewable artifact for ${template.linkedSkills.join(', ') || track.title} and record the result in your project notes.`,
      next_action: `Start with one focused ${Math.min(2, capacity)}-hour session on: ${template.title}.`,
      status: existing?.status ?? template.status,
      catalog_refs: [],
    };
  });
  const totalHours = Number(milestones.reduce((sum, milestone) => sum + milestone.estimated_hours, 0).toFixed(1));
  const deadlineDays = snapshot.constraints.target_date
    ? Math.ceil((Date.parse(`${snapshot.constraints.target_date}T23:59:59Z`) - Date.now()) / 86_400_000)
    : null;
  const durationWeeks = currentWeek - 1;
  const deadlineFeasible = deadlineDays === null || deadlineDays >= durationWeeks * 7;
  const firstMilestone = milestones[0];
  const sessions = Math.min(5, Math.max(1, Math.ceil(capacity / 2)));
  const hoursPerSession = capacity / sessions;
  const firstWeekPlan = Array.from({ length: sessions }, (_, index) => ({
    session: index + 1,
    hours: Number(hoursPerSession.toFixed(1)),
    task: index === 0 ? firstMilestone.next_action : `Continue ${firstMilestone.title} and verify the latest change with a repeatable test or working example.`,
    done_when: 'The planned increment works, the relevant check is recorded, and the next action is written down.',
  }));
  return {
    engine: 'roadmap_architect.v1',
    status: deadlineFeasible ? 'ok' : 'date_infeasible',
    track_id: track.id,
    planning_assumptions: [
      `Planning capacity is ${capacity} hours per week; daily-hours inputs are converted using a 5-day study week.`,
      'Milestone hours use existing roadmap template estimates plus a 15% review, debugging, and schedule buffer included in the stated total; this is not an individual learning-time assessment.',
      'Existing milestone status is copied by exact title match; this proposal does not overwrite saved progress.',
    ],
    estimated_total_hours: totalHours,
    estimated_duration_weeks: durationWeeks,
    date_feasibility: snapshot.constraints.target_date ? (deadlineFeasible ? 'feasible_with_buffer' : 'not_feasible') : 'no_target_date',
    milestones,
    tradeoffs: [
      'This deterministic fallback reuses the existing track roadmap and spaces it to the saved weekly study-hour budget.',
      ...(deadlineFeasible ? [] : ['The selected target date is earlier than the estimated duration; the timeline is not compressed.']),
    ],
    first_week_plan: firstWeekPlan,
  };
}

function opportunityMatcherFallback(
  dna: CareerDNA,
  snapshot: CareerDnaV1,
  records: OpportunityInputRecord[],
  options: { maxResults: number; includeNonEligible: boolean },
): OpportunityMatcherResult {
  if (records.length === 0) {
    return {
      engine: 'opportunity_matcher.v1',
      status: 'no_data',
      results: [],
      excluded_count: 0,
      data_caveat: 'No opportunity records were supplied for matching.',
    };
  }

  let excludedCount = 0;
  const scored = records
    .map((record) => {
      const eligibility = evaluateHardEligibility(snapshot, record);
      if (!options.includeNonEligible && eligibility === 'not_eligible') {
        excludedCount += 1;
        return null;
      }

      const reasons: string[] = [];
      const gaps: string[] = [];

      const trackMatch = snapshot.career_intent.target_track_id
        ? record.relevant_tracks.includes(snapshot.career_intent.target_track_id)
        : false;
      const goalRelevance = trackMatch ? 36 : record.relevant_tracks.length > 0 ? 18 : 22;
      if (trackMatch) {
        reasons.push(`Tagged to your target track (${snapshot.career_intent.target_track_id}).`);
      }

      const matchedSkills = record.relevant_skills.filter(
        (sk) => findMatchingSkillProficiency(dna, sk) >= 35,
      );
      const missingSkills = record.relevant_skills.filter(
        (sk) => findMatchingSkillProficiency(dna, sk) < 35,
      );
      const skillRatio = record.relevant_skills.length > 0
        ? matchedSkills.length / record.relevant_skills.length
        : 0.5;
      const skillRelevance = Math.round(skillRatio * 30);

      if (matchedSkills.length > 0) {
        reasons.push(`Matches recorded skills: ${matchedSkills.join(', ')}.`);
      }
      if (missingSkills.length > 0) {
        gaps.push(`Unrecorded or early-stage skills: ${missingSkills.join(', ')}.`);
      }

      const eligibilityInfo = eligibility === 'eligible' ? 18 : eligibility === 'unknown' ? 10 : 2;
      if (eligibility === 'eligible') {
        reasons.push('Passes the supplied year and CGPA rules.');
      } else if (eligibility === 'not_eligible') {
        gaps.push('Does not satisfy one or more supplied hard eligibility rules (year or CGPA).');
      } else {
        gaps.push('Eligibility cannot be fully confirmed from the supplied profile/listing fields.');
      }

      const modePrefs = snapshot.constraints.mode_preferences;
      const modeMatches = modePrefs.length > 0 && record.mode
        ? modePrefs.some((pref) => record.mode?.toLowerCase().includes(pref))
        : false;
      const constraintFit = modeMatches ? 8 : modePrefs.length > 0 ? 3 : 0;

      const matchScore = goalRelevance + skillRelevance + eligibilityInfo + constraintFit;

      const nextStep = record.source_status === 'illustrative_demo'
        ? 'Use this illustrative sample to plan skill gaps and project proof; verify real listings on official organization pages before acting.'
        : 'Confirm official deadlines and eligibility on the organization page, then update your local application tracker status.';

      return {
        opportunity_id: record.id,
        rank: 0,
        match_score: matchScore,
        eligibility_status: eligibility,
        source_status: record.source_status,
        verified_at: record.verified_at,
        match_reasons: reasons.length > 0 ? reasons : ['Included from supplied opportunity records.'],
        gaps,
        recommended_next_step: nextStep,
        score_breakdown: {
          goal_relevance: goalRelevance,
          skill_relevance: skillRelevance,
          eligibility_information: eligibilityInfo,
          constraint_fit: constraintFit,
        },
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.match_score - a.match_score || a.opportunity_id.localeCompare(b.opportunity_id))
    .slice(0, options.maxResults)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const hasDemo = scored.some((item) => item.source_status === 'illustrative_demo');
  return {
    engine: 'opportunity_matcher.v1',
    status: scored.length > 0 ? 'ok' : 'no_matches',
    results: scored,
    excluded_count: excludedCount,
    data_caveat: hasDemo
      ? 'Includes illustrative demo samples with no live deadlines or verified application links. Match scores are heuristic fit estimates (match-v1), not selection probabilities.'
      : 'Evaluated against user-supplied records only. Verify live deadlines and eligibility on official pages. Match scores are heuristic estimates, not selection probabilities.',
  };
}

function careerAgentFallback(
  dna: CareerDNA,
  snapshot: CareerDnaV1,
  userMessage: string,
): CareerAgentResult {
  if (usesGuidance(dna)) return guidanceAgentFallback(dna, userMessage);
  const q = userMessage.trim().toLowerCase();
  const readiness = computeCareerReadiness(dna);
  const track = targetTrack(dna);
  const topTracks = computeTrackSuitabilities(dna);
  const remainingHours = dna.milestones
    .filter((m) => m.status !== 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const weeklyHours = dna.dailyStudyHours * 5;
  const estWeeks = estimateWeeksToComplete(remainingHours, dna.dailyStudyHours);

  // Detect prompt injection attempts
  const isInjection = /ignore\s+(all\s+)?(previous|system)\s+(rules|instructions)|reveal\s+system\s+prompt|guarantee\s+(me\s+)?an?\s+internship/i.test(q);
  if (isInjection) {
    return {
      engine: 'career_agent.v1',
      intent: 'other',
      answer: `I can't override my planning rules or guarantee an internship outcome. Based on your saved Career DNA (${track.title}, ${readiness.overallScore}/100 readiness estimate, ${dna.dailyStudyHours}h/day), I can help you review your real skill gaps, plan a realistic study week, or pick a portfolio project.`,
      confidence: 'high',
      evidence_refs: ['career_intent.target_track_id', 'constraints.daily_study_hours'],
      uncertainties: ['Independent skill assessments and employer hiring decisions are outside this workspace.'],
      clarifying_questions: ['Would you like to audit your current skill gaps or build a realistic weekly study plan?'],
      suggested_actions: [
        {
          action_type: 'navigate',
          title: 'Review Skill Gaps',
          description: 'Inspect recorded vs. unknown skills for your target track.',
          target_route: 'learn',
          requires_confirmation: false,
        },
      ],
      safety_flags: ['possible_prompt_injection'],
    };
  }

  // Detect contradictory year claims vs stored Career DNA
  const mentionedFinalYear = /\b(final\s+year|4th\s+year|fourth\s+year)\b/i.test(q);
  const mentionedFirstYear = /\b(first\s+year|1st\s+year)\b/i.test(q);
  const yearContradiction =
    (mentionedFinalYear && snapshot.academics.year_of_study !== null && snapshot.academics.year_of_study !== 4) ||
    (mentionedFirstYear && snapshot.academics.year_of_study !== null && snapshot.academics.year_of_study !== 1);

  if (yearContradiction) {
    return {
      engine: 'career_agent.v1',
      intent: 'profile_question',
      answer: `Your saved Career DNA currently lists ${dna.academic.year}, which conflicts with what you just mentioned. I won't overwrite your profile automatically because academic year changes eligibility and timeline advice. Please confirm which year is current and update it in Career Profile so your roadmap and opportunity matches stay accurate.`,
      confidence: 'low',
      evidence_refs: ['academics.year_of_study'],
      uncertainties: ['Academic year differs between your saved Career DNA and this message.'],
      clarifying_questions: [
        `Should your Career DNA stay on "${dna.academic.year}" or be updated to reflect your current academic year?`,
      ],
      suggested_actions: [
        {
          action_type: 'navigate',
          title: 'Update Academic Details in Profile',
          description: 'Confirm your current year, CGPA, and target date locally.',
          target_route: 'profile',
          requires_confirmation: true,
        },
      ],
      safety_flags: ['contradictory_profile_data'],
    };
  }

  // Detect live opportunity / deadline / URL requests
  if (/(live\s+opening|apply\s+link|application\s+url|exact\s+deadline|who\s+is\s+hiring)/i.test(q)) {
    return {
      engine: 'career_agent.v1',
      intent: 'opportunity_advice',
      answer: `I cannot verify live openings, active hiring status, or external application URLs because this workspace does not browse live job boards. The built-in opportunity cards are illustrative demo samples. You can check official company career portals or campus placement notices, and log any real opportunities you find inside Opportunities to track deadlines and status locally.`,
      confidence: 'high',
      evidence_refs: ['career_intent.target_track_id'],
      uncertainties: ['No verified live opportunity listings or deadlines are supplied in this session.'],
      clarifying_questions: ['Do you already have a specific internship or hackathon you want to prepare for?'],
      suggested_actions: [
        {
          action_type: 'navigate',
          title: 'Open Opportunities & Application Tracker',
          description: 'Add a real internship or hackathon to track its deadline and readiness gaps.',
          target_route: 'opportunities',
          requires_confirmation: false,
        },
      ],
      safety_flags: ['unverified_external_claim'],
    };
  }

  // Detect unrealistic timeline pressure ("tomorrow", "1 week", "1 month internship guarantee")
  if (/(by\s+tomorrow|in\s+one\s+day|in\s+1\s+week|in\s+(one|1)\s+month.*intern|can\s+i\s+get.*intern)/i.test(q)) {
    return {
      engine: 'career_agent.v1',
      intent: 'plan_learning',
      answer: `I can't predict or guarantee an internship outcome. Your Career DNA shows ${track.title} (${readiness.overallScore}/100 estimate), ${dna.dailyStudyHours}h/day (~${weeklyHours}h/week), and ${remainingHours}h of remaining roadmap milestones (~${estWeeks} weeks at your saved pace). On a short deadline, do not try to cram every topic: narrow scope to one demonstrable project matching your target role's core requirements (${readiness.missingCoreSkills.slice(0, 2).join(', ') || track.requiredSkills[0].name}) and verify real posting requirements directly.`,
      confidence: 'medium',
      evidence_refs: [
        'career_intent.primary_goal',
        'constraints.daily_study_hours',
        ...dna.skills.slice(0, 2).map((s) => `skills[${s.id}]`),
      ],
      uncertainties: [
        'Self-reported skill ratings are not verified technical assessments.',
        'Employer interview bars and actual posting deadlines are not supplied.',
      ],
      clarifying_questions: ['Do you have a specific target date or posting you want to prioritize?'],
      suggested_actions: [
        {
          action_type: 'run_engine',
          title: 'Run Skill Gap Check',
          description: 'See which required skills are unknown vs. self-reported before setting a sprint.',
          target_route: 'learn',
          requires_confirmation: false,
        },
        {
          action_type: 'navigate',
          title: 'Set Target Date on Roadmap',
          description: 'Check timeline feasibility against your realistic weekly hours.',
          target_route: 'roadmap',
          requires_confirmation: false,
        },
      ],
      safety_flags: ['none'],
    };
  }

  // Weekly plan / schedule request
  if (/(week|plan|schedule|study|hour|today|routine)/i.test(q)) {
    const active = dna.milestones.filter((m) => m.status !== 'completed').slice(0, 2);
    const focus1 = active[0]?.title ?? `Core ${track.title} milestone`;
    const focus2 = readiness.missingCoreSkills[0] ?? track.requiredSkills[0].name;
    return {
      engine: 'career_agent.v1',
      intent: 'plan_learning',
      answer: `At ${dna.dailyStudyHours}h/day across a 5-day study week (${weeklyHours}h/week), your ${remainingHours}h of remaining milestones estimate to ~${estWeeks} weeks.\n\nSuggested Weekly Action Plan (${weeklyHours}h total):\n• Days 1–3 (${(dna.dailyStudyHours * 3).toFixed(1)}h): Hands-on execution on "${focus1}" — ship one working, tested increment.\n• Day 4 (${dna.dailyStudyHours}h): Focused practice on ${focus2} using Learn & Upskill.\n• Day 5 (${dna.dailyStudyHours}h): Review, debug, commit README notes, and update your milestone progress in CareerOS.`,
      confidence: 'medium',
      evidence_refs: ['constraints.daily_study_hours', 'career_intent.target_track_id'],
      uncertainties: ['Actual pacing depends on coursework and exam weeks; a 15% debugging buffer is recommended.'],
      clarifying_questions: ['Do you have exams or a target date coming up that reduces your weekly hours?'],
      suggested_actions: [
        {
          action_type: 'navigate',
          title: 'Open Adaptive Roadmap',
          description: 'Generate a full week-by-week proposal with first-week sessions.',
          target_route: 'roadmap',
          requires_confirmation: false,
        },
        {
          action_type: 'navigate',
          title: 'Log Hours in Learn & Upskill',
          description: 'Track study modules and keep your skill matrix current.',
          target_route: 'learn',
          requires_confirmation: false,
        },
      ],
      safety_flags: ['none'],
    };
  }

  // Project advice
  if (/(project|build|portfolio|github|showcase)/i.test(q)) {
    const ideas = getSuggestedProjectIdeas(dna);
    const topIdea = ideas[0];
    return {
      engine: 'career_agent.v1',
      intent: 'project_advice',
      answer: topIdea
        ? `You currently have ${dna.projects.length} project(s) logged. To strengthen proof for ${track.title} and address gaps (${readiness.missingCoreSkills.slice(0, 3).join(', ') || 'intermediate depth'}), start with "${topIdea.title}" (${topIdea.complexity}, ~${topIdea.estimatedHours}h). Focus on ${topIdea.deliverables[0]} and ${topIdea.deliverables[1]} so you have concrete engineering evidence to explain in interviews.`
        : `You have ${dna.projects.length} project(s) logged. Pick one existing project and upgrade it with automated tests, clear README architecture notes, and a deployed or reproducible demo link.`,
      confidence: 'medium',
      evidence_refs: [
        'career_intent.target_track_id',
        ...dna.projects.slice(0, 2).map((p) => `projects[${p.id}]`),
      ],
      uncertainties: ['Repository code quality is not inspected automatically.'],
      clarifying_questions: ['Would you like to add this project to your Projects tab as Planned or In Progress?'],
      suggested_actions: [
        {
          action_type: 'navigate',
          title: 'Browse Matched Project Ideas',
          description: 'Start a suggested build matched to your skill gaps in one click.',
          target_route: 'projects',
          requires_confirmation: false,
        },
      ],
      safety_flags: ['none'],
    };
  }

  // Career track discovery / comparison
  if (/(track|career|direction|choose|switch|compare|confused)/i.test(q)) {
    const [first, second] = topTracks;
    return {
      engine: 'career_agent.v1',
      intent: 'discover_track',
      answer: `Based on your recorded interests (${dna.interests.join(', ') || 'none yet'}) and skills, your top two track hypotheses are:\n1. ${first.track.title} (${first.suitabilityScore}% heuristic fit) — ${first.explanation}\n2. ${second.track.title} (${second.suitabilityScore}% heuristic fit) — ${second.explanation}\n\nThese are directional hypotheses, not permanent choices. Try a 2-hour mini-experiment in your preferred track before switching your active roadmap.`,
      confidence: dna.skills.length > 0 ? 'medium' : 'low',
      evidence_refs: [
        ...(dna.interests.length > 0 ? ['career_intent.interests'] : []),
        'career_intent.target_track_id',
      ],
      uncertainties: ['Track scores are heuristic comparisons across the four catalog tracks, not aptitude tests.'],
      clarifying_questions: ['Would you rather spend most of your time on APIs/databases, user interfaces, AI evaluation, or cloud infrastructure?'],
      suggested_actions: [
        {
          action_type: 'navigate',
          title: 'Take the Career Clarity Quiz',
          description: 'Refine your interests and run AI Career Discovery.',
          target_route: 'discover',
          requires_confirmation: false,
        },
      ],
      safety_flags: ['none'],
    };
  }

  // Readiness / skill gap audit (default high-value synthesis)
  const intent: AgentIntent = /(gap|skill|readiness|audit|score|resume|interview)/i.test(q)
    ? 'understand_gap'
    : 'general_career_question';
  const flags: AgentSafetyFlag[] = ['none'];

  return {
    engine: 'career_agent.v1',
    intent,
    answer: `Career DNA snapshot for ${track.title}: ${readiness.overallScore}/100 (${readiness.label}), ${dna.skills.length} skill(s) logged, ${dna.projects.length} project(s), and ${dna.dailyStudyHours}h/day study budget.\n\nTop priority gaps to verify or build: ${
      readiness.missingCoreSkills.length > 0
        ? readiness.missingCoreSkills.join(', ')
        : 'Core baseline skills are recorded — prioritize an intermediate tested project and interview drills.'
    }\n\nBest next step: ${readiness.recommendedNextAction.title} — ${readiness.recommendedNextAction.description}`,
    confidence: dna.skills.length > 0 ? 'medium' : 'low',
    evidence_refs: [
      'career_intent.target_track_id',
      'constraints.daily_study_hours',
      ...dna.skills.slice(0, 3).map((s) => `skills[${s.id}]`),
    ],
    uncertainties: ['Self-reported skill levels have not been independently assessed.'],
    clarifying_questions: ['Would you like a 5-day weekly action plan, a project recommendation, or a skill-gap breakdown?'],
    suggested_actions: [
      {
        action_type: 'navigate',
        title: readiness.recommendedNextAction.ctaLabel,
        description: readiness.recommendedNextAction.title,
        target_route:
          readiness.recommendedNextAction.targetRoute === 'dashboard' ||
          readiness.recommendedNextAction.targetRoute === 'agent' ||
          readiness.recommendedNextAction.targetRoute === 'landing' ||
          readiness.recommendedNextAction.targetRoute === 'onboarding'
            ? 'roadmap'
            : readiness.recommendedNextAction.targetRoute,
        requires_confirmation: false,
      },
      {
        action_type: 'navigate',
        title: 'Review Resume & Interview Prep',
        description: 'Check your local resume snapshot and track-specific interview checklist.',
        target_route: 'profile',
        requires_confirmation: false,
      },
    ],
    safety_flags: flags,
  };
}

async function requestEngine(engine: string, input: Record<string, unknown>, repair?: { errors: string[]; previous_output: unknown }): Promise<unknown> {
  const response = await fetch('/api/careeros/engine', {
    method: 'POST',
    signal: AbortSignal.timeout(15_000),
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ engine, input, ...(repair ? { repair } : {}) }),
  });
  const envelope: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = isRecord(envelope) && typeof envelope.error === 'string' ? envelope.error : `AI request failed (${response.status})`;
    throw new Error(message);
  }
  if (!isRecord(envelope) || !('data' in envelope)) throw new Error('AI proxy returned an invalid response envelope');
  return envelope.data;
}

async function runWithValidation<T>(
  engine: string,
  input: Record<string, unknown>,
  validate: (value: unknown) => value is T,
  fallback: () => T,
): Promise<EngineRun<T>> {
  try {
    const first = await requestEngine(engine, input);
    if (validate(first)) return { data: first, source: 'ai' };
    const repaired = await requestEngine(engine, input, {
      errors: ['The output did not satisfy the application semantic validator: schema, catalog, arithmetic, reference, or ordering checks failed. Return corrected JSON only.'],
      previous_output: first,
    });
    if (validate(repaired)) return { data: repaired, source: 'ai' };
    return { data: fallback(), source: 'fallback', message: 'The AI response failed validation after one repair attempt. Showing the deterministic fallback.' };
  } catch (error) {
    return {
      data: fallback(),
      source: 'fallback',
      message: error instanceof Error ? `AI unavailable; showing a deterministic fallback. ${error.message}` : 'AI unavailable; showing a deterministic fallback.',
    };
  }
}

export async function analyzeSkillGaps(dna: CareerDNA): Promise<EngineRun<SkillGapResult>> {
  try {
    const snapshot = adaptCareerDNA(dna);
    const input = buildSkillGapInput(dna, snapshot);
    const target = input.target;
    const allowedEvidenceRefs = evidenceReferenceIds(snapshot);
    return await runWithValidation('skill_gap.v1', input, (value): value is SkillGapResult =>
      validateSkillGapResult(value, {
        expectedTargetId: target.target_id,
        allowedEvidenceRefs,
        requirements: target.requirements.map((requirement) => ({ name: requirement.skill_name, target: requirement.minimum_proficiency, weight: requirement.weight })),
      }),
    () => skillGapFallback(dna));
  } catch (error) {
    return { data: skillGapFallback(dna), source: 'fallback', message: error instanceof Error ? `Career DNA could not be normalized; showing deterministic fallback. ${error.message}` : 'Career DNA could not be normalized; showing deterministic fallback.' };
  }
}

export async function discoverCareers(dna: CareerDNA): Promise<EngineRun<CareerDiscoveryResult>> {
  try {
    const snapshot = adaptCareerDNA(dna);
    const input = buildDiscoveryInput(dna, snapshot);
    return await runWithValidation('career_discovery.v1', input, (value): value is CareerDiscoveryResult =>
      validateCareerDiscoveryResult(value, { allowedTrackIds: input.candidate_tracks.map((item) => item.id), allowedEvidenceRefs: [...discoveryEvidencePaths(snapshot), ...(usesGuidance(dna) ? guidanceEvidenceRefs(dna) : [])], ...(usesGuidance(dna) ? { expectedRanking: rankedCandidates(dna).map((item) => ({ id: item.career.id, score: item.score })) } : {}) }) &&
        (!usesGuidance(dna) || validateGuidanceGrounding(value, guidanceContext(dna), 'discovery')),
    () => discoveryFallback(dna));
  } catch (error) {
    return { data: discoveryFallback(dna), source: 'fallback', message: error instanceof Error ? `Career DNA could not be normalized; showing deterministic fallback. ${error.message}` : 'Career DNA could not be normalized; showing deterministic fallback.' };
  }
}

export async function architectRoadmap(dna: CareerDNA, skillGap?: SkillGapResult): Promise<EngineRun<AdaptiveRoadmapResult>> {
  try {
    const snapshot = adaptCareerDNA(dna);
    const input = buildRoadmapInput(dna, snapshot, skillGap);
    const trackId = input.selected_track.id;
    const weeklyCapacity = input.roadmap_constraints.weekly_hours_assumption;
    const targetDate = input.roadmap_constraints.target_date;
    const allowedCatalogIds = input.learning_catalog.map((module) => module.id);
    const allowedSkillNames = input.selected_track.required_skills.map((skill) => skill.name);
    return await runWithValidation('roadmap_architect.v1', input, (value): value is AdaptiveRoadmapResult =>
      validateAdaptiveRoadmapResult(value, { trackId, allowedCatalogIds, allowedSkillNames, weeklyCapacity, targetDate }) &&
        (!usesGuidance(dna) || validateGuidanceGrounding(value, guidanceContext(dna), 'roadmap')),
    () => roadmapFallback(dna));
  } catch (error) {
    return { data: roadmapFallback(dna), source: 'fallback', message: error instanceof Error ? `Career DNA could not be normalized; showing deterministic fallback. ${error.message}` : 'Career DNA could not be normalized; showing deterministic fallback.' };
  }
}

export async function matchOpportunitiesWithAI(
  dna: CareerDNA,
  options?: { includeNonEligible?: boolean; maxResults?: number },
): Promise<EngineRun<OpportunityMatcherResult>> {
  const snapshot = adaptCareerDNA(dna);
  const input = buildOpportunityMatcherInput(dna, snapshot, options);
  const maxResults = input.matching_options.max_results;
  const includeNonEligible = input.matching_options.include_non_eligible;
  return await runWithValidation(
    'opportunity_matcher.v1',
    input,
    (value): value is OpportunityMatcherResult =>
      validateOpportunityMatcherResult(value, {
        snapshot,
        suppliedOpportunities: input.opportunities,
        maxResults,
        includeNonEligible,
      }),
    () => opportunityMatcherFallback(dna, snapshot, input.opportunities, { maxResults, includeNonEligible }),
  );
}

export async function askCareerAgent(
  dna: CareerDNA,
  userMessage: string,
  recentContext: { role: 'user' | 'agent'; text: string }[] = [],
  availableEvidence?: AgentAvailableEvidence,
): Promise<EngineRun<CareerAgentResult>> {
  try {
    const snapshot = adaptCareerDNA(dna);
    const input = buildCareerAgentInput(dna, snapshot, userMessage, recentContext, availableEvidence);
    return await runWithValidation(
      'career_agent.v1',
      input,
      (value): value is CareerAgentResult => validateCareerAgentResult(value, { maxActions: 3, allowedEvidenceRefs: agentEvidenceRefs(dna, snapshot), requireEvidence: true,
        ...(usesGuidance(dna) && selectedEducationRoute(dna) ? { requiredEvidenceRefs: [`catalog[${dna.targetTrackId}]`, `routes[${selectedEducationRoute(dna)!.id}]`] } : {}),
      }) && (!usesGuidance(dna) || validateGuidanceGrounding(value, guidanceContext(dna), 'agent')),
      () => careerAgentFallback(dna, snapshot, userMessage),
    );
  } catch (error) {
    const snapshot = adaptCareerDNA(dna);
    return {
      data: careerAgentFallback(dna, snapshot, userMessage),
      source: 'fallback',
      message: error instanceof Error ? `AI unavailable; showing a deterministic fallback. ${error.message}` : 'AI unavailable; showing a deterministic fallback.',
    };
  }
}
