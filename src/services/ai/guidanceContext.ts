import { CATALOG, findCareer } from '../../guidance/catalog';
import { evaluateRoute, getGuidance, rankCareers } from '../../guidance/engine';
import { STAGES, STREAMS } from '../../guidance/types';
import type { CareerDNA } from '../../types/career';

/** A small ranked allowlist, not an unbounded catalog in every provider request. */
export const MAX_CANDIDATE_CAREERS = 4;
export function selectedEducationRoute(dna: CareerDNA) {
  const career = findCareer(dna.targetTrackId);
  return career?.routes.find((route) => route.id === dna.educationRouteId) ?? career?.routes[0];
}

export function usesGuidance(dna: CareerDNA): boolean {
  return (
    Boolean(dna.guidance) ||
    dna.targetTrackId === 'exploring' ||
    Boolean(
      findCareer(dna.targetTrackId) &&
        !['backend-engineering', 'ai-ml-systems', 'fullstack-product', 'cloud-devops'].includes(
          dna.targetTrackId
        )
    )
  );
}

export function rankedCandidates(dna: CareerDNA) {
  return rankCareers(getGuidance(dna))
    .filter((item) => CATALOG.some((career) => career.id === item.career.id))
    .slice(0, MAX_CANDIDATE_CAREERS);
}

export function guidanceContext(dna: CareerDNA) {
  const profile = getGuidance(dna);
  const ranked = rankedCandidates(dna);
  const selected = findCareer(dna.targetTrackId);
  const selectedRoute = selectedEducationRoute(dna);
  // At most four careers overall, including an explicitly selected out-of-shortlist career.
  const careers =
    selected && !ranked.some((item) => item.career.id === selected.id)
      ? [
          ...ranked.slice(0, MAX_CANDIDATE_CAREERS - 1),
          {
            career: selected,
            score: 0,
            reasons: ['Explicitly selected for exploration; not a top-ranked recommendation.'],
          },
        ]
      : ranked;
  const capacity =
    Number.isFinite(dna.dailyStudyHours) && dna.dailyStudyHours > 0 && dna.dailyStudyHours <= 16
      ? dna.dailyStudyHours * 5
      : null;
  const focus = selected ?? careers[0]?.career;
  const weeklyActions =
    capacity === null
      ? []
      : [
          {
            hours: Math.floor(capacity * 40) / 100,
            task: `Compare official requirements for ${selectedRoute?.title ?? 'two career pathways'}`,
            done_when: 'Save a source-backed checklist of prerequisites and unresolved questions.',
          },
          {
            hours: Math.floor(capacity * 40) / 100,
            task: `Try ${focus?.project.title ?? 'a small interest experiment'}`,
            done_when:
              focus?.project.deliverable ?? 'Save one artifact and reflect on your interests.',
          },
          {
            hours: Math.floor(capacity * 20) / 100,
            task: 'Review feedback and reflect on your next step',
            done_when:
              'Record learning, questions and your preferred next action without changing a goal automatically.',
          },
        ];
  return {
    stage: profile.stage,
    stage_label: STAGES[profile.stage],
    stream: profile.stream,
    stream_label: STREAMS[profile.stream],
    selected_career_id: selected?.id ?? null,
    selected_education_route_id: selectedRoute?.id ?? null,
    weekly_hours: capacity,
    weekly_actions: weeklyActions,
    goal: dna.primaryGoal.trim().slice(0, 300) || null,
    eligibility_policy:
      'Route evidence is deterministic decision support, not admission or licensing confirmation. Verify official current rules. Alternatives do not confer equivalent regulated credentials.',
    careers: careers.map(({ career, score, reasons }) => ({
      id: career.id,
      title: career.title,
      domain: career.domain,
      score,
      reasons: reasons.slice(0, 6),
      skills: career.skills.slice(0, 8),
      project: career.project,
      resource: career.resource,
      routes: (career.id === selected?.id && selectedRoute
        ? [selectedRoute, ...career.routes.filter((route) => route.id !== selectedRoute.id)].slice(
            0,
            2
          )
        : career.routes.slice(0, 2)
      ).map((route) => ({
        id: route.id,
        title: route.title,
        qualification: route.qualification,
        entry_stage: route.entryStage,
        subjects: route.subjects,
        exams: route.exams,
        duration: route.duration,
        steps: route.steps.slice(0, 6),
        regulated: Boolean(route.regulated),
        source: route.source,
        evaluation: evaluateRoute(profile, route),
      })),
    })),
  };
}

export function guidanceEvidenceRefs(dna: CareerDNA): string[] {
  const context = guidanceContext(dna);
  return [
    'guidance.stage',
    'guidance.stream',
    'guidance.subjects',
    'guidance.strengths',
    'guidance.interests',
    'guidance.budget',
    ...(getGuidance(dna).maxYears === undefined ? [] : ['guidance.maxYears']),
    ...context.careers.flatMap((career) => [
      `catalog[${career.id}]`,
      ...career.routes.map((route) => `routes[${route.id}]`),
    ]),
  ];
}
