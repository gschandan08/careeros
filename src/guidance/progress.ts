import { getLearningForTrack, getMilestonesForTrack } from '../data/demoPersona';
import type { CareerDNA } from '../types/career';
import { findCareer } from './catalog';
import { getGuidance } from './engine';
import type { GuidanceProfile } from './types';

type ProgressItem = { id: string };
/** Keep active and archived work separate: switching goals must not count unrelated work as current progress. */
function reconcile<T extends ProgressItem>(
  templates: T[],
  active: T[],
  history: T[],
  started: (item: T) => boolean,
  restore: (template: T, previous: T) => T,
  keepActive: (item: T) => boolean = () => false
) {
  const known = new Map([...history, ...active].map((item) => [item.id, item]));
  const next = templates.map((template) => {
    const previous = known.get(template.id);
    known.delete(template.id);
    return previous ? restore(template, previous) : template;
  });
  const archived = [] as T[];
  for (const entry of known.values()) {
    if (keepActive(entry)) next.push(entry);
    else if (started(entry)) archived.push(entry);
  }
  return { next, archived };
}
export function rebuildGoalPlan(dna: CareerDNA): CareerDNA {
  const milestones = reconcile(
    getMilestonesForTrack(dna.targetTrackId, false, dna.guidance, dna.educationRouteId),
    dna.milestones,
    dna.milestoneHistory ?? [],
    (m) => m.status !== 'pending',
    (template, old) => ({ ...template, status: old.status }),
    (m) => !!m.isCustom
  );
  const modules = reconcile(
    getLearningForTrack(dna.targetTrackId),
    dna.learningModules,
    dna.learningHistory ?? [],
    (m) => m.status !== 'Not Started' || m.completedHours > 0,
    (template, old) => ({
      ...template,
      status: old.status,
      completedHours: Math.min(template.estimatedHours, old.completedHours),
    })
  );
  return {
    ...dna,
    milestones: milestones.next,
    milestoneHistory: milestones.archived,
    learningModules: modules.next,
    learningHistory: modules.archived,
  };
}
export function changeGuidance(dna: CareerDNA, profile: GuidanceProfile): CareerDNA {
  const previous = getGuidance(dna);
  const next = { ...dna, guidance: profile, interests: profile.interests };
  if (
    previous.stage !== profile.stage ||
    previous.stream !== profile.stream ||
    previous.budget !== profile.budget ||
    previous.maxYears !== profile.maxYears ||
    previous.subjects.join('|') !== profile.subjects.join('|')
  )
    return rebuildGoalPlan(next);
  return next;
}
export function changeEducationRoute(dna: CareerDNA, routeId: string): CareerDNA {
  if (
    routeId === dna.educationRouteId ||
    !findCareer(dna.targetTrackId)?.routes.some((r) => r.id === routeId)
  )
    return dna;
  return rebuildGoalPlan({ ...dna, educationRouteId: routeId });
}
