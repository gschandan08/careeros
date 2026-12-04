import { describe, expect, it } from 'vitest';
import { createBlankCareerDNA } from './demoPersona';
import {
  getIndiaPathway,
  getStageProgressStatus,
  INDIA_PATHWAY_ROUTES,
  inferPathwayFromAcademic,
  resolvePathwaySelection,
} from './indiaPathways';
import { applyPathwaySelectionUpdate } from '../utils/careerDnaTransitions';
import { validateImportedCareerDNA } from '../utils/storage';

describe('India Post-10th education-to-career pathways', () => {
  it('models the complete 10th -> Inter (PCM) -> B.Tech -> M.Tech -> PhD lifecycle with exams, internships, and job exits', () => {
    const pcmRoute = getIndiaPathway('pcm-btech');
    expect(pcmRoute.stages.map((s) => s.id)).toEqual([
      'class-10',
      'intermediate-pcm',
      'ug-btech',
      'pg-mtech',
      'phd',
    ]);

    for (const route of INDIA_PATHWAY_ROUTES) {
      expect(route.stages.length).toBeGreaterThanOrEqual(4);
      for (const stage of route.stages) {
        expect(stage.entranceExams.length).toBeGreaterThan(0);
        expect(stage.internshipWindows.length).toBeGreaterThan(0);
        expect(stage.jobExitPoints.length).toBeGreaterThan(0);
      }
    }
  });

  it('infers sensible default pathway stages from academic backgrounds', () => {
    expect(
      inferPathwayFromAcademic({
        degree: 'Class 10',
        branch: 'General',
        year: 'Class 10',
        cgpa: 9.0,
        institution: '',
      })
    ).toEqual({ routeId: 'pcm-btech', currentStageId: 'class-10', targetStageId: 'pg-mtech' });

    expect(
      inferPathwayFromAcademic({
        degree: 'Polytechnic Diploma',
        branch: 'CSE',
        year: 'Second year',
        cgpa: 8.2,
        institution: '',
      })
    ).toEqual({
      routeId: 'diploma-btech',
      currentStageId: 'polytechnic-diploma',
      targetStageId: 'ug-btech-lateral',
    });

    expect(
      inferPathwayFromAcademic({
        degree: 'M.Tech',
        branch: 'CSE',
        year: 'First year',
        cgpa: 8.5,
        institution: '',
      })
    ).toEqual({ routeId: 'pcm-btech', currentStageId: 'pg-mtech', targetStageId: 'phd' });
  });

  it('clamps targetStageId so it never precedes currentStageId and preserves valid updates', () => {
    const base = createBlankCareerDNA();
    const updated = applyPathwaySelectionUpdate(base, {
      routeId: 'pcm-btech',
      currentStageId: 'pg-mtech',
      targetStageId: 'ug-btech',
    });
    expect(updated.pathway).toEqual({
      routeId: 'pcm-btech',
      currentStageId: 'pg-mtech',
      targetStageId: 'pg-mtech',
    });

    const phdGoal = applyPathwaySelectionUpdate(updated, { targetStageId: 'phd' });
    expect(resolvePathwaySelection(phdGoal)).toEqual({
      routeId: 'pcm-btech',
      currentStageId: 'pg-mtech',
      targetStageId: 'phd',
    });

    expect(getStageProgressStatus(0, 2, 4)).toBe('completed');
    expect(getStageProgressStatus(2, 2, 4)).toBe('current');
    expect(getStageProgressStatus(4, 2, 4)).toBe('planned');
    expect(getStageProgressStatus(4, 2, 2)).toBe('beyond_target');
  });

  it('sanitizes pathway selections cleanly during JSON backup import', () => {
    const imported = validateImportedCareerDNA({
      name: 'Chandan',
      skills: [],
      pathway: {
        routeId: 'pcm-btech',
        currentStageId: 'ug-btech',
        targetStageId: 'phd',
      },
    });
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.data.pathway).toEqual({
      routeId: 'pcm-btech',
      currentStageId: 'ug-btech',
      targetStageId: 'phd',
    });

    const invalidRoute = validateImportedCareerDNA({
      name: 'Chandan',
      skills: [],
      pathway: { routeId: 'invalid-route', currentStageId: 'ug-btech', targetStageId: 'phd' },
    });
    expect(invalidRoute.ok).toBe(true);
    if (!invalidRoute.ok) return;
    expect(invalidRoute.data.pathway).toBeUndefined();
  });
});
