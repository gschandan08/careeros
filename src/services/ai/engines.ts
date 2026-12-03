import { CAREER_TRACKS, DEFAULT_LEARNING_MODULES, TRACK_MILESTONES } from '../../data/demoPersona';
import type { CareerDNA, CareerTrack, MilestonePhase } from '../../types/career';
import { adaptCareerDNA } from './careerDnaAdapter';
import {
  ALLOWED_TRACK_IDS,
  buildDiscoveryInput,
  buildRoadmapInput,
  buildSkillGapInput,
  discoveryEvidencePaths,
  evidenceReferenceIds,
} from './catalogs';
import type {
  AdaptiveRoadmapResult,
  CareerDiscoveryResult,
  EngineRun,
  SkillGapResult,
} from './types';
import {
  isRecord,
  validateAdaptiveRoadmapResult,
  validateCareerDiscoveryResult,
  validateSkillGapResult,
} from './validation';

const skillKey = (value: string) => value.trim().toLocaleLowerCase();

function targetTrack(dna: CareerDNA): CareerTrack {
  return CAREER_TRACKS.find((track) => track.id === dna.targetTrackId) ?? CAREER_TRACKS[0];
}

function skillGapFallback(dna: CareerDNA): SkillGapResult {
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
          : `No skill record or linked project evidence was found. This is unknown, not evidence of zero ability.` ,
      evidence_refs: evidenceRefs,
      recommended_action: action,
      estimated_hours: module?.estimatedHours ?? null,
      confidence: skill ? 'low' as const : 'low' as const,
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
          : `${track.title} has some overlap with the supplied skills, but your profile does not state it as a goal; treat it as an option to explore.` ,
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
  const totalHours = milestones.reduce((sum, milestone) => sum + milestone.estimated_hours, 0);
  const deadlineDays = snapshot.constraints.target_date
    ? Math.ceil((Date.parse(`${snapshot.constraints.target_date}T00:00:00Z`) - Date.now()) / 86_400_000)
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

async function requestEngine(engine: string, input: Record<string, unknown>, repair?: { errors: string[]; previous_output: unknown }): Promise<unknown> {
  const response = await fetch('/api/careeros/engine', {
    method: 'POST',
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
    if (validate(first)) return { data: first, source: 'gemini' };
    const repaired = await requestEngine(engine, input, {
      errors: ['The output did not satisfy the application semantic validator: schema, catalog, arithmetic, reference, or ordering checks failed. Return corrected JSON only.'],
      previous_output: first,
    });
    if (validate(repaired)) return { data: repaired, source: 'gemini' };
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
      validateCareerDiscoveryResult(value, { allowedTrackIds: ALLOWED_TRACK_IDS, allowedEvidenceRefs: discoveryEvidencePaths(snapshot) }),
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
      validateAdaptiveRoadmapResult(value, { trackId, allowedCatalogIds, allowedSkillNames, weeklyCapacity, targetDate }),
    () => roadmapFallback(dna));
  } catch (error) {
    return { data: roadmapFallback(dna), source: 'fallback', message: error instanceof Error ? `Career DNA could not be normalized; showing deterministic fallback. ${error.message}` : 'Career DNA could not be normalized; showing deterministic fallback.' };
  }
}
