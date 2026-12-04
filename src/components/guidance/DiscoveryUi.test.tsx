import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { CareerDNA } from '../../types/career';
import type { CareerEntry } from '../../guidance/types';
import { OnboardingPage } from '../../pages/OnboardingPage';
import { DiscoverPage } from '../../pages/DiscoverPage';
import { GuidanceForm } from './GuidanceForm';
import { DiscoveryRoutes } from './DiscoveryCareerCard';

// Fictional fixture checks rendering only; it is not production career advice.
const fixture = vi.hoisted(() => {
  const career: CareerEntry = {
    id: 'example-design',
    title: 'Example creative career',
    domain: 'Creative practice',
    description: 'A fixture for cross-domain UI coverage.',
    interests: ['creative work'],
    strengths: ['visual thinking'],
    subjects: ['Art'],
    skills: ['Drawing'],
    routes: [
      {
        id: 'example-route',
        title: 'Example preparation route',
        qualification: 'Provider qualification',
        entryStage: 'intermediate',
        subjects: ['Art'],
        exams: [],
        duration: 'Verify duration',
        steps: ['Compare provider requirements'],
        source: { title: 'Example official source', url: 'https://example.org/' },
      },
    ],
    project: { title: 'Example project', task: 'Sketch an idea', deliverable: 'A sketch' },
    resource: { title: 'Example resource', url: 'https://example.org/' },
    sectors: ['Creative practice'],
    progression: 'Explore relevant roles',
  };
  const makeDNA = (): CareerDNA => ({
    version: 1,
    isDemoPersona: true,
    onboardingCompleted: true,
    name: 'Arjun Sharma',
    academic: {
      degree: 'B.Tech',
      branch: 'CSE',
      year: 'Second year',
      cgpa: 7.5,
      institution: 'Demo institution',
    },
    interests: ['Backend Development'],
    primaryGoal: 'Demo engineering goal',
    targetTrackId: 'backend-engineering',
    dailyStudyHours: 2,
    skills: [
      {
        id: 'python',
        name: 'Python',
        category: 'Languages',
        level: 'Beginner',
        proficiency: 40,
        notes: '',
      },
    ],
    projects: [],
    milestones: [],
    learningModules: [],
    achievements: [],
    activities: [],
    savedOpportunityIds: [],
    updatedAt: '',
  });
  return { career, makeDNA, dna: makeDNA() };
});
vi.mock('../../guidance/catalog', () => ({
  CATALOG: [fixture.career],
  findCareer: (id: string) => (id === fixture.career.id ? fixture.career : undefined),
}));
vi.mock('../../data/demoPersona', () => ({
  ARJUN_DEMO_PERSONA: fixture.makeDNA(),
  CAREER_TRACKS: [],
  DISCOVERY_QUIZ_QUESTIONS: [],
}));
vi.mock('../../hooks/useCareerDNA', () => ({
  useCareerDNA: () => ({
    dna: fixture.dna,
    completeOnboarding: vi.fn(),
    updateGuidance: vi.fn(),
    selectTargetTrack: vi.fn(),
    trackSuitabilities: [],
    saveQuizAnswers: vi.fn(),
  }),
}));
vi.mock('../../hooks/useTheme', () => ({
  useTheme: () => ({ theme: 'light', toggleTheme: vi.fn() }),
}));
vi.mock('../../services/ai/engines', () => ({ discoverCareers: vi.fn() }));
vi.mock('../../utils/careerCalculations', () => ({ levelFromProficiency: () => 'Beginner' }));

beforeEach(() => {
  fixture.dna = fixture.makeDNA();
});

describe('stream-independent guidance UI', () => {
  it('starts new onboarding neutrally even when the workspace currently displays the demo', () => {
    const html = renderToStaticMarkup(<OnboardingPage onCancel={() => {}} onComplete={() => {}} />);
    expect(html).toContain('Personal &amp; Academic Baseline');
    expect(html).toContain('Prefill Demo');
    expect(html).not.toContain('value="Arjun Sharma"');
    expect(html).not.toContain('value="CSE"');
    expect(html).not.toContain('value="7.5"');
    expect(html).toContain('<option value="class10" selected="">');
    expect(html).toContain('<option value="undecided" selected="">');
    expect(html).toContain('<option value="" selected="">Not specified</option>');
  });

  it('preserves non-demo existing personal and academic values when editing onboarding', () => {
    fixture.dna = {
      ...fixture.makeDNA(),
      isDemoPersona: false,
      name: 'Existing learner',
      academic: {
        degree: 'B.Com',
        branch: 'Commerce',
        year: 'Final year',
        cgpa: 8,
        institution: 'Existing college',
      },
    };
    const html = renderToStaticMarkup(<OnboardingPage onCancel={() => {}} onComplete={() => {}} />);
    expect(html).toContain('value="Existing learner"');
    expect(html).toContain('<option value="B.Com" selected="">');
    expect(html).toContain('value="Commerce"');
    expect(html).toContain('value="8"');
  });

  it('provides labelled evidence and constraints without pretending to measure aptitude', () => {
    const html = renderToStaticMarkup(
      <GuidanceForm
        value={{
          stage: 'class10',
          stream: 'undecided',
          interests: [],
          subjects: [],
          strengths: [],
          budget: 'unspecified',
        }}
        onChange={() => {}}
      />
    );
    expect(html).toContain('not a psychometric test');
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('for="guidance-years"');
    expect(html).toContain('for="guidance-budget"');
    expect(html).toContain('for="guidance-other-subject"');
    expect(html).not.toContain('checked=""');
  });

  it('browses non-technical domains even when the saved profile came from engineering', () => {
    const html = renderToStaticMarkup(<DiscoverPage onNavigate={() => {}} />);
    expect(html).toContain('Example creative career');
    expect(html).toContain('01 Quick Finder');
    expect(html).toContain('02 Compare &amp; What-If');
    expect(html).toContain('03 Browse All 1');
    expect(html).toContain('Your Top 3 Matches');
    expect(html).toContain('Creative practice');
    expect(html).toContain('Compare career');
    expect(html).toContain('Exploration ordering:');
    expect(html).not.toContain('AI Verified');
    expect(html).not.toContain('points/100');
  });

  it('shows route checks, official links and non-equivalent licence caveats', () => {
    const html = renderToStaticMarkup(
      <DiscoveryRoutes
        career={fixture.career}
        profile={{
          stage: 'class10',
          stream: 'undecided',
          interests: [],
          strengths: [],
          subjects: [],
          budget: 'unspecified',
        }}
      />
    );
    expect(html).toContain('Next educational step required');
    expect(html).toContain('not an admission decision');
    expect(html).toContain('do not confer the same professional licence');
    expect(html).toContain('href="https://example.org/"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
