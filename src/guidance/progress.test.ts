import { describe, expect, it } from 'vitest';
import { createBlankCareerDNA } from '../data/demoPersona';
import { applyTargetTrackSelection } from '../utils/careerDnaTransitions';
import { validateImportedCareerDNA } from '../utils/storage';
import {
  buildTodayStudyPlan,
  getSuggestedProjectIdeas,
  getTargetTrack,
} from '../utils/careerCalculations';
import { findCareer } from './catalog';
import { changeEducationRoute } from './progress';
import { restoreGuidance } from './restore';

const select = (dna: ReturnType<typeof createBlankCareerDNA>, id: string) =>
  applyTargetTrackSelection(dna, id, true)!.next;

describe('one goal across a local workspace', () => {
  it('starts undecided without attaching demo engineering progress', () => {
    const blank = createBlankCareerDNA();
    expect(blank.targetTrackId).toBe('exploring');
    expect(getTargetTrack(blank).id).toBe('exploring');
    expect(blank.interests).toEqual([]);
    expect(getSuggestedProjectIdeas(blank)).toEqual([]);
  });
  it('keeps completed work in backup, excludes it from another plan, and restores it on return', () => {
    const previous = select(createBlankCareerDNA(), 'law');
    const done = previous.milestones[0].id;
    const learned = previous.learningModules[0].id;
    previous.milestones[0] = { ...previous.milestones[0], status: 'completed' };
    previous.learningModules[0] = {
      ...previous.learningModules[0],
      status: 'In Progress',
      completedHours: 1,
    };
    const changed = select(previous, 'physician');
    expect(changed.milestones.some((m) => m.id === done)).toBe(false);
    expect(changed.milestoneHistory?.find((m) => m.id === done)?.status).toBe('completed');
    const restored = validateImportedCareerDNA({ ...changed, name: 'Mira' });
    expect(restored.ok).toBe(true);
    if (!restored.ok) throw Error(restored.error);
    const back = select(restored.data, 'law');
    expect(back.milestones.find((m) => m.id === done)?.status).toBe('completed');
    expect(back.learningModules.find((m) => m.id === learned)?.completedHours).toBe(1);
    expect(back.milestoneHistory?.some((m) => m.id === done)).toBe(false);
  });
  it('only selects an alternative belonging to the career and keeps it on reload', () => {
    const dna = select(createBlankCareerDNA(), 'physician');
    expect(changeEducationRoute(dna, 'nonexistent')).toBe(dna);
    const route = findCareer('physician')!.routes[1];
    const next = changeEducationRoute(dna, route.id);
    const restored = validateImportedCareerDNA({ ...next, name: 'Nila' });
    expect(restored.ok && restored.data.educationRouteId).toBe(route.id);
    expect(next.milestones.some((m) => m.id.includes(route.id))).toBe(true);
  });
  it('keeps the student-selected goal in projects, learning and daily time budget', () => {
    for (const id of ['accounting', 'electrician', 'physician', 'design', 'law']) {
      const dna = select(createBlankCareerDNA(), id);
      expect(getSuggestedProjectIdeas(dna).map((p) => p.trackId)).toEqual([id]);
      expect(dna.learningModules[0].skillName).toBe(findCareer(id)!.skills[0]);
      for (const h of [0.5, 1, 3.5])
        expect(
          buildTodayStudyPlan({ ...dna, dailyStudyHours: h }).reduce((sum, b) => sum + b.hours, 0)
        ).toBeCloseTo(h);
    }
  });
  it('treats invalid imported assessment keys as unknown and bounds every list', () => {
    expect(restoreGuidance({ stage: '__proto__', stream: 'pcm' })).toBeUndefined();
    const restored = restoreGuidance({
      stage: 'ug',
      stream: 'arts',
      budget: {},
      maxYears: -1,
      subjects: Array.from({ length: 100 }, (_, i) => 'subject' + i),
      strengths: [' Sketching ', 'Sketching', 42],
    });
    expect(restored?.subjects).toHaveLength(36);
    expect(restored?.strengths).toEqual(['Sketching']);
    expect(restored?.budget).toBe('unspecified');
    expect(restored?.maxYears).toBeUndefined();
  });
});
