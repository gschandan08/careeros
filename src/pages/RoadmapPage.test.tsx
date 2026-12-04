import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ARJUN_DEMO_PERSONA, createBlankCareerDNA } from '../data/demoPersona';
import { CATALOG } from '../guidance/catalog';
import { createGoalMilestones } from '../guidance/plans';
import { freshGuidance } from '../guidance/types';
import type { CareerDNA, RoadmapMilestone } from '../types/career';
import { RoadmapPage } from './RoadmapPage';

const context = vi.hoisted(() => ({ current: null as unknown }));
vi.mock('../hooks/useCareerDNA', () => ({ useCareerDNA: () => context.current }));

function setProfile(dna: CareerDNA) {
  context.current = {
    dna, targetTrack: { title: 'Legacy fallback title' },
    setMilestoneStatus: vi.fn(), addMilestone: vi.fn(), deleteMilestone: vi.fn(),
    updateBasicProfile: vi.fn(), setEducationRoute: vi.fn(), updatePathwaySelection: vi.fn(),
  };
}

const historical: RoadmapMilestone = {
  id: 'old-completed', trackId: 'backend-engineering', title: 'Saved earlier work',
  phase: 'Core Engineering', description: 'Earlier learning evidence is retained.',
  targetWeek: 'Earlier plan', estimatedHours: 20, status: 'completed', linkedSkills: [],
};

beforeEach(() => setProfile(createBlankCareerDNA()));

describe('RoadmapPage saved-plan integration', () => {
  it('offers discovery rather than a technology pathway to undecided students', () => {
    const html = renderToStaticMarkup(<RoadmapPage onNavigate={vi.fn()} />);
    expect(html).toContain('Explore careers and streams');
    expect(html).not.toContain('Post-10th India Pathway');
    expect(html).not.toContain('pathway-route-select');
    expect(html).not.toContain('Core Engineering');
    const blank = createBlankCareerDNA();
    expect(html).toContain(`0/${blank.milestones.length} active milestones completed`);
    for (const milestone of blank.milestones) expect(html).toContain(milestone.title);
  });

  it('shows broad-career pathways and preserves custom work and history separately', () => {
    const career = CATALOG.find(item => !['backend-engineering', 'ai-ml-systems', 'fullstack-product', 'cloud-devops'].includes(item.id))!;
    const guidance = { ...freshGuidance(), stream: 'arts' as const };
    const plan = createGoalMilestones(career, guidance);
    setProfile({ ...createBlankCareerDNA(), targetTrackId: career.id, guidance,
      milestones: [...plan, { ...historical, id: 'custom', title: 'My independent learning task', trackId: 'previous-goal', isCustom: true }],
      milestoneHistory: [historical],
    });
    const html = renderToStaticMarkup(<RoadmapPage />);
    expect(html).toContain('Education &amp; Career Pathways');
    expect(html).toContain('My independent learning task');
    expect(html).toContain('Custom · retained');
    expect(html).toContain('Saved progress from other goals or routes (1)');
    expect(html).toContain('Saved earlier work');
    expect(html).toContain(`1/${plan.length + 1} active milestones completed`);
    expect(html).not.toContain('Post-10th India Pathway');
    expect(html).not.toContain('Core Engineering');
    expect(html).not.toContain('Archived status for Saved earlier work');
  });

  it('does not count completed milestones for another route as current qualification progress', () => {
    const career = CATALOG.find(item => item.routes.length >= 2)!;
    const guidance = freshGuidance();
    const first = createGoalMilestones(career, guidance, career.routes[0].id).map(item => ({ ...item, status: 'completed' as const }));
    const second = createGoalMilestones(career, guidance, career.routes[1].id);
    setProfile({ ...createBlankCareerDNA(), targetTrackId: career.id, guidance, educationRouteId: career.routes[1].id,
      milestones: [...second, ...first],
    });
    const html = renderToStaticMarkup(<RoadmapPage />);
    expect(html).toContain(`0/${second.length} active milestones completed`);
    expect(html).toContain(`Saved progress from other goals or routes (${first.length})`);
  });

  it('retains the legacy pathway controls for existing unmodified demo profiles', () => {
    setProfile({ ...ARJUN_DEMO_PERSONA, guidance: undefined });
    const html = renderToStaticMarkup(<RoadmapPage />);
    expect(html).toContain('Post-10th India Pathway');
    expect(html).toContain('pathway-route-select');
    expect(html).toContain('pathway-current-stage');
    expect(html).toContain('pathway-target-stage');
    expect(html).not.toContain('Optional legacy technology pathway');
  });
});
