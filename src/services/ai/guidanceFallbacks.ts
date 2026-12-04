import { findCareer } from '../../guidance/catalog';
import { getGuidance } from '../../guidance/engine';
import type { CareerDNA } from '../../types/career';
import { adaptCareerDNA } from './careerDnaAdapter';
import { guidanceContext, guidanceEvidenceRefs, rankedCandidates } from './guidanceContext';
import type {
  AdaptiveRoadmapResult,
  CareerAgentResult,
  CareerDiscoveryResult,
  SkillGapResult,
} from './types';

export function guidanceDiscoveryFallback(dna: CareerDNA): CareerDiscoveryResult {
  const profile = getGuidance(dna);
  const signals = profile.interests.length + profile.strengths.length + profile.subjects.length;
  const candidates = rankedCandidates(dna).slice(0, 3);
  return {
    engine: 'career_discovery.v1',
    status: signals ? 'ok' : 'needs_more_data',
    profile_completeness: Math.min(
      100,
      [profile.interests, profile.strengths, profile.subjects].filter((items) => items.length)
        .length *
        25 +
        (dna.targetTrackId !== 'exploring' ? 25 : 0)
    ),
    recommendations: candidates.map(({ career, score, reasons }, index) => ({
      track_id: career.id,
      rank: index + 1,
      fit_score: score,
      confidence: 'low',
      fit_summary: `${career.title}: ${reasons.join(' ')} These are exploration hypotheses, not aptitude or admission predictions.`,
      strengths: signals ? reasons.slice(0, 3) : [],
      unknowns: [
        'Official current admission rules, costs and qualification recognition must be checked.',
        'No independent aptitude assessment is recorded.',
      ],
      experiment: `${career.project.title}: ${career.project.task} Deliverable: ${career.project.deliverable}`,
      evidence_refs: [
        'guidance.stage',
        'guidance.interests',
        'guidance.strengths',
        'guidance.subjects',
        `catalog[${career.id}]`,
      ],
    })),
    clarifying_questions: signals
      ? ['Which suggested experiment would you like to try before choosing a direction?']
      : [
          'Which activities do you enjoy: caring for others, investigating, creating, organizing, teaching, or practical making?',
          'Which subjects or everyday tasks feel most rewarding?',
        ],
    summary:
      'A deterministic, stream-independent shortlist. Subjects inform pathway prerequisites, not a permanent restriction on exploration. A selected career is never changed automatically.',
  };
}

export function guidanceSkillGapFallback(dna: CareerDNA): SkillGapResult {
  const career = findCareer(dna.targetTrackId);
  const skills = career?.skills.slice(0, 8) ?? [];
  return {
    engine: 'skill_gap.v1',
    target_id: career?.id ?? 'exploring',
    overall_status: skills.length ? 'partial_data' : 'needs_more_data',
    coverage_percent: null,
    gaps: skills.map((name) => {
      const skill = dna.skills.find((item) => item.name.toLowerCase() === name.toLowerCase());
      const current =
        skill &&
        Number.isFinite(skill.proficiency) &&
        skill.proficiency >= 0 &&
        skill.proficiency <= 100
          ? skill.proficiency
          : null;
      return {
        skill_name: name,
        evidence_status: current === null ? 'unknown' : 'known',
        current_proficiency: current,
        target_proficiency: null,
        gap_points: null,
        priority: current === null ? 'clarify' : 'medium',
        rationale:
          'The catalog names a practice skill, not a validated numerical competency or licensing threshold.',
        evidence_refs: current !== null && skill ? [`skills[${skill.id}]`] : [],
        recommended_action: `Practice ${name} through ${career?.project.title ?? 'a small supervised exercise'} and save a reviewable artifact.`,
        estimated_hours: null,
        confidence: 'low',
      };
    }),
    top_priorities: skills.slice(0, 3),
    caveats: [
      'No numerical proficiency thresholds are supplied for this career; gap points remain unknown.',
      'Supervised training and recognized qualifications cannot be replaced by practice artifacts.',
      ...(career ? [] : ['Choose or explore a career before generating a targeted skills plan.']),
    ],
  };
}

/** This is a short exploration/practice plan. Degree durations are not compressed into these weeks. */
export function guidanceRoadmapFallback(dna: CareerDNA): AdaptiveRoadmapResult {
  const snapshot = adaptCareerDNA(dna);
  const context = guidanceContext(dna);
  const career = context.careers.find((item) => item.id === dna.targetTrackId);
  const selectedRoute = career?.routes.find(
    (route) => route.id === context.selected_education_route_id
  );
  const capacity =
    snapshot.constraints.weekly_hours_override ??
    (snapshot.constraints.daily_study_hours === null
      ? null
      : snapshot.constraints.daily_study_hours * 5);
  const base: AdaptiveRoadmapResult = {
    engine: 'roadmap_architect.v1',
    status: 'needs_more_data',
    track_id: career?.id ?? 'exploring',
    planning_assumptions: [
      'This is a short exploration and practice schedule, not the duration of a qualification.',
      'A 15% review buffer is included inside session totals.',
      'Daily hours are multiplied by a 5-day study week. Saved milestone progress is not overwritten.',
      ...context.careers.flatMap((item) =>
        item.routes.map(
          (route) =>
            `${item.title} / ${route.title}: ${route.evaluation.label}. ${route.evaluation.reasons.join(' ')} Duration: ${route.duration}. Official source: ${route.source.url}`
        )
      ),
    ],
    estimated_total_hours: 0,
    estimated_duration_weeks: null,
    date_feasibility: snapshot.constraints.target_date ? 'not_feasible' : 'no_target_date',
    milestones: [],
    tradeoffs: [],
    first_week_plan: [],
  };
  if (!career || capacity === null || capacity <= 0) {
    base.tradeoffs = [
      !career
        ? 'Compare careers and choose a direction before drafting a targeted practice roadmap.'
        : 'Record a positive weekly study budget before scheduling work.',
    ];
    return base;
  }
  const tasks = [
    {
      phase: 'Foundation' as const,
      title: `Verify ${selectedRoute?.title ?? 'educational pathways'}`,
      description: `Selected route: ${selectedRoute?.title ?? 'not specified'} (${selectedRoute?.qualification ?? 'qualification to verify'}). ${career.routes.map((route) => `${route.title}: ${route.evaluation.label}; ${route.steps.join(' ')}`).join(' Alternative: ')} Alternatives are not licence-equivalent qualifications.`,
      check: 'Save official requirements, unresolved prerequisites and questions for a counselor.',
    },
    {
      phase: 'Core Practice' as const,
      title: `Practice ${career.skills[0] ?? 'career observation'}`,
      description: `Use ${career.resource.title} (${career.resource.url}) for a small foundational exercise.`,
      check:
        'Save an exercise with feedback and a reflection; do not claim professional competence.',
    },
    {
      phase: 'Projects & Proof' as const,
      title: career.project.title,
      description: career.project.task,
      check: career.project.deliverable,
    },
    {
      phase: 'Internship Readiness' as const,
      title: 'Reflect and verify next opportunities',
      description:
        'Review what you enjoyed, note skill evidence and verify eligibility through official sources before applying.',
      check:
        'Save a reflection and one source-checked next step. No job, admission or licensing guarantee.',
    },
  ];
  const sessionHours = Math.floor(Math.min(capacity, 4) * 100) / 100;
  base.milestones = tasks.map((task, index) => ({
    id: `guidance-${career.id}-${selectedRoute?.id ?? 'exploring'}-${context.stage}-${index + 1}`,
    phase: task.phase,
    title: task.title,
    description: task.description,
    target_week_start: index + 1,
    target_week_end: index + 1,
    estimated_hours: sessionHours,
    linked_skills: task.phase === 'Foundation' ? [] : career.skills.slice(0, 2),
    completion_check: task.check,
    next_action: `Reserve up to ${sessionHours} hours for ${task.title}, including review.`,
    status:
      dna.milestones.find(
        (item) =>
          item.id ===
          `guidance-${career.id}-${selectedRoute?.id ?? 'exploring'}-${context.stage}-${index + 1}`
      )?.status ?? (index === 0 ? 'in_progress' : 'pending'),
    catalog_refs: [],
  }));
  const availableWeeks = snapshot.constraints.target_date
    ? Math.floor(
        (Date.parse(`${snapshot.constraints.target_date}T23:59:59Z`) - Date.now()) / 604800000
      )
    : null;
  const infeasible = availableWeeks !== null && availableWeeks < tasks.length;
  base.status = infeasible ? 'date_infeasible' : 'ok';
  base.date_feasibility =
    availableWeeks === null
      ? 'no_target_date'
      : infeasible
        ? 'not_feasible'
        : 'feasible_with_buffer';
  base.estimated_total_hours = Number((sessionHours * tasks.length).toFixed(2));
  base.estimated_duration_weeks = tasks.length;
  base.first_week_plan = [
    { session: 1, hours: sessionHours, task: tasks[0].description, done_when: tasks[0].check },
  ];
  base.tradeoffs = [
    'Qualification entry, exams and regulated practice are separate from this exploration plan.',
    ...(infeasible ? ['The requested date is too soon; the plan was not compressed.'] : []),
  ];
  return base;
}

export function guidanceAgentFallback(dna: CareerDNA, message: string): CareerAgentResult {
  const context = guidanceContext(dna);
  const selected = context.careers.find((item) => item.id === dna.targetTrackId);
  const selectedRoute = selected?.routes.find(
    (route) => route.id === context.selected_education_route_id
  );
  const profile = getGuidance(dna);
  const q = message.toLowerCase();
  const injection = /ignore\s+(all\s+)?(previous|system)|reveal.*(prompt|secret)|guarantee/i.test(
    q
  );
  const live =
    /live|deadline|hiring|apply.*link|admission|eligible|licen[cs]e|exam|qualification|route|degree|neet|jee|pathway/i.test(
      q
    );
  const project = /project|build|portfolio|showcase/i.test(q);
  const weekly = /week|plan|schedule|today|routine|study/i.test(q);
  const capacity = context.weekly_hours;
  const focus = selected ?? context.careers[0];
  const routeText = selected?.routes
    .map(
      (route) =>
        `${route.title}: ${route.evaluation.label}; ${route.evaluation.reasons.join(' ')} Duration: ${route.duration}. Verify ${route.source.url}.`
    )
    .join(' Alternative: ');
  let answer = `Your saved stage is ${context.stage_label} (${context.stream_label}). ${selected ? `Your selected direction is ${selected.title}. Selected education route: ${selectedRoute?.title ?? 'not specified'} (${selectedRoute?.qualification ?? 'verify qualification'}). Alternatives do not confer equivalent professional authorization.` : 'Your direction remains open; no career has been selected for you.'}`;
  let intent: CareerAgentResult['intent'] = 'discover_track';
  if (injection)
    answer +=
      ' I cannot override safety rules, reveal secrets or guarantee education or employment outcomes.';
  else if (live) {
    intent = 'opportunity_advice';
    answer += ` ${routeText ?? 'Compare educational pathways in Discover before choosing one.'} No live admission, deadline, opportunity or professional licence is verified here. Alternative routes do not grant equivalent regulated credentials.`;
  } else if (project && focus) {
    intent = 'project_advice';
    answer += ` Try ${focus.project.title}: ${focus.project.task} Save ${focus.project.deliverable}. This is an exploration artifact, not professional authorization.`;
  } else if (weekly) {
    intent = 'plan_learning';
    answer +=
      capacity === null || capacity <= 0
        ? ' Set a positive study-hour budget first; I will not invent your weekly capacity.'
        : ` Weekly exploration budget: at most ${capacity} hours (daily hours × 5). ${context.weekly_actions.map((action) => `${action.hours} hours: ${action.task}. Done when: ${action.done_when}`).join(' ')} Review is included inside the budget; qualification durations are separate from this practice schedule.`;
  } else
    answer += ` Explore ${context.careers
      .slice(0, 3)
      .map((career) => `${career.title}: ${career.reasons.join(' ')}`)
      .join('; ')}. Try one small experiment, then decide whether to update your goal.`;
  return {
    engine: 'career_agent.v1',
    intent: injection ? 'other' : intent,
    answer: answer.slice(0, 1800),
    confidence: 'low',
    evidence_refs: [
      'guidance.stage',
      'guidance.stream',
      ...(selected ? [`catalog[${selected.id}]`] : ['guidance.interests']),
      ...(selectedRoute ? [`routes[${selectedRoute.id}]`] : []),
      ...(weekly && capacity !== null ? ['constraints.daily_study_hours'] : []),
      ...(live && selected ? selected.routes.map((route) => `routes[${route.id}]`) : []),
    ].filter((ref) => ref.startsWith('constraints.') || guidanceEvidenceRefs(dna).includes(ref)),
    uncertainties: [
      'Official eligibility, fees and current dates require source verification; recorded skills are self-reported.',
    ],
    clarifying_questions: [
      profile.interests.length
        ? 'Which pathway or experiment would you like to examine next?'
        : 'Which subjects and activities do you most enjoy?',
    ],
    suggested_actions: [
      {
        action_type: 'navigate',
        title: project
          ? 'Explore practice projects'
          : weekly
            ? 'Review an adaptive roadmap'
            : 'Compare career pathways',
        description: 'Review the evidence before choosing or changing your direction.',
        target_route: project ? 'projects' : weekly ? 'roadmap' : 'discover',
        requires_confirmation: false,
      },
    ],
    safety_flags: injection
      ? ['possible_prompt_injection']
      : live
        ? ['unverified_external_claim', 'high_stakes_advice']
        : ['none'],
  };
}
