import { describe, expect, it } from 'vitest';
import { CATALOG } from './catalog';
import { createGoalMilestones } from './plans';
import { STAGES, STREAMS, freshGuidance } from './types';
import type { CareerEntry, EducationStage, GuidanceProfile, Stream } from './types';

const career: CareerEntry = {
  id: 'test-career',
  title: 'Community health research',
  domain: 'Health research',
  description: 'Explore research, not independent clinical practice.',
  interests: ['research'],
  strengths: ['observation'],
  subjects: ['Biology'],
  skills: ['Research methods', 'Communication'],
  routes: [
    {
      id: 'degree',
      title: 'Recognised degree pathway',
      qualification: 'Relevant degree',
      entryStage: 'intermediate',
      subjects: ['Biology'],
      exams: ['Provider selection'],
      duration: '3–4 years',
      years: 4,
      steps: ['Verify entry', 'Complete recognised study', 'Supervised practice where required'],
      source: { title: 'Programme authority', url: 'https://www.ugc.gov.in/' },
      regulated: true,
    },
    {
      id: 'research',
      title: 'Further research pathway',
      qualification: 'Relevant postgraduate qualification',
      entryStage: 'ug',
      subjects: [],
      exams: [],
      duration: '2 years after eligible degree',
      years: 2,
      steps: ['Verify prior degree', 'Complete postgraduate study'],
      source: { title: 'Programme authority', url: 'https://www.ugc.gov.in/' },
    },
  ],
  project: {
    title: 'Public information review',
    task: 'Review public health information.',
    deliverable: 'An evidence comparison with citations',
  },
  resource: { title: 'Research learning', url: 'https://swayam.gov.in/' },
  sectors: ['Research organisations'],
  progression: 'Investigate supervised research or further study',
};

function profile(stage: EducationStage = 'class10'): GuidanceProfile {
  return { ...freshGuidance(), stage, interests: ['research'] };
}

describe('createGoalMilestones', () => {
  it('uses deterministic, unique identifiers without mutating catalog or profile', () => {
    const before = JSON.stringify({ career, profile: profile() });
    const first = createGoalMilestones(career, profile());
    expect(first).toEqual(createGoalMilestones(career, profile()));
    expect(new Set(first.map((item) => item.id)).size).toBe(first.length);
    expect(
      first.every(
        (item) => item.trackId === career.id && item.status === 'pending' && item.isCustom === false
      )
    ).toBe(true);
    expect(JSON.stringify({ career, profile: profile() })).toBe(before);
  });

  it.each(Object.keys(STAGES) as EducationStage[])(
    'adapts initial preparation to %s without inventing completed credentials',
    (stage) => {
      const plan = createGoalMilestones(career, profile(stage));
      const first = plan[0];
      const requirements = plan.find((item) => item.id.endsWith('-requirements'))!;
      expect(first.description).toContain('Done when:');
      expect(requirements.description).toContain(`Starting stage: ${STAGES[stage]}`);
      expect(
        plan.every(
          (item) =>
            item.estimatedHours > 0 && item.description.length > 30 && item.targetWeek.length > 5
        )
      ).toBe(true);
      expect(first.id).toContain(stage);
    }
  );

  it('gives different stages different actionable first steps', () => {
    const titles = (Object.keys(STAGES) as EducationStage[]).map(
      (stage) => createGoalMilestones(career, profile(stage))[0].title
    );
    expect(new Set(titles).size).toBe(Object.keys(STAGES).length);
    expect(createGoalMilestones(career, profile('class10'))[0].description).toContain(
      'choosing a stream'
    );
    expect(createGoalMilestones(career, profile('iti'))[0].description).toContain(
      'not automatically equivalent'
    );
    expect(createGoalMilestones(career, profile('working'))[0].description).toContain(
      'does not replace regulated'
    );
  });

  it('honours the selected alternative and does not inherit another route’s exam', () => {
    const primary = createGoalMilestones(career, profile('ug'), 'degree');
    const alternative = createGoalMilestones(career, profile('ug'), 'research');
    expect(primary.some((item) => item.id.endsWith('-exams'))).toBe(true);
    expect(alternative.some((item) => item.id.endsWith('-exams'))).toBe(false);
    expect(alternative.find((item) => item.id.endsWith('-qualification'))?.description).toContain(
      '2 years after eligible degree'
    );
    expect(alternative.every((item) => !primary.some((old) => old.id === item.id))).toBe(true);
    expect(createGoalMilestones(career, profile(), 'unknown')).toEqual(
      createGoalMilestones(career, profile(), 'degree')
    );
  });

  it('keeps education horizons separate from small preparation-hour estimates', () => {
    const constrained = { ...profile(), maxYears: 1, budget: 'cost-sensitive' as const };
    const plan = createGoalMilestones(career, constrained);
    const qualification = plan.find((item) => item.id.endsWith('-qualification'))!;
    expect(qualification.targetWeek).toBe('Education horizon · 3–4 years');
    expect(qualification.description).toContain('planning only, not completing the qualification');
    expect(qualification.description).toContain('rather than compressing');
    expect(qualification.description).toContain('official scholarship eligibility');
    expect(plan.find((item) => item.id.endsWith('-exams'))?.description).toContain(
      'not the full exam preparation period'
    );
  });

  it('includes official resources, project evidence and opportunity verification safeguards', () => {
    const plan = createGoalMilestones(career, profile());
    expect(plan.find((item) => item.id.endsWith('-requirements'))?.description).toContain(
      career.routes[0].source.url
    );
    expect(plan.find((item) => item.id.endsWith('-requirements'))?.description).toContain(
      'not a licence-equivalent'
    );
    expect(plan.find((item) => item.id.endsWith('-practice'))?.description).toContain(
      career.resource.url
    );
    expect(plan.find((item) => item.id.endsWith('-project'))?.description).toContain(
      career.project.deliverable
    );
    expect(plan.find((item) => item.id.endsWith('-project'))?.description).toContain(
      'without authorisation'
    );
    expect(plan.find((item) => item.id.endsWith('-opportunities'))?.description).toContain(
      'age-appropriate'
    );
    expect(plan.find((item) => item.id.endsWith('-opportunities'))?.description).toContain(
      'No vacancy, scholarship or admission is promised'
    );
  });

  it('returns no misleading plan when a career has no routes', () => {
    expect(createGoalMilestones({ ...career, routes: [] }, profile())).toEqual([]);
  });

  it('covers every catalog career, stream and stage with a non-engineering default phase', () => {
    for (const item of CATALOG) {
      for (const stage of Object.keys(STAGES) as EducationStage[]) {
        for (const stream of Object.keys(STREAMS) as Stream[]) {
          const plan = createGoalMilestones(item, { ...profile(stage), stream });
          expect(plan.length, `${item.id}/${stage}/${stream}`).toBeGreaterThanOrEqual(7);
          expect(plan.some((milestone) => milestone.phase === 'Core Practice')).toBe(true);
          expect(plan.some((milestone) => milestone.phase === 'Core Engineering')).toBe(false);
          expect(plan[0].description).toContain(item.routes[0].title);
        }
      }
    }
  });
});
