import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { LearningPractice } from './LearningPractice';
import { ProjectPlanner } from './ProjectPlanner';
import { ProfessionalPractice } from './ProfessionalPractice';
import { OpportunityDiscovery } from './OpportunityDiscovery';

const state = vi.hoisted(() => ({
  dna: {
    targetTrackId: 'research-role',
    dailyStudyHours: 1,
    skills: [],
    projects: [
      {
        id: 'p1',
        title: 'Public report analysis',
        description: 'Compare public information',
        status: 'Planned',
        complexity: 'Beginner',
        skillsDemonstrated: ['Source checking'],
        evidenceSummary: '',
      },
    ],
    customOpportunities: [],
    applicationTracker: {},
  },
  career: {
    id: 'research-role',
    title: 'Research specialist',
    domain: 'Research',
    skills: ['Source checking', 'Communication'],
    routes: [],
    sectors: ['Education'],
    project: {
      title: 'Research brief',
      task: 'Compare public reports and cite sources.',
      deliverable: 'A brief with source links and limitations.',
    },
    resource: { title: 'Official research resource', url: 'https://www.ncs.gov.in/' },
  },
}));
vi.mock('../../hooks/useCareerDNA', () => ({
  useCareerDNA: () => ({ dna: state.dna, targetTrack: { title: 'Research specialist' } }),
}));
vi.mock('../../guidance/catalog', () => ({ findCareer: () => state.career }));

describe('practice component accessibility and honest boundaries', () => {
  it('renders role-specific learning resource, task, deliverable and labelled session controls', () => {
    const html = renderToStaticMarkup(<LearningPractice />);
    expect(html).toContain('Official research resource');
    expect(html).toContain('Compare public reports and cite sources.');
    expect(html).toContain('A brief with source links and limitations.');
    expect(html.match(/type="checkbox"/g)).toHaveLength(3);
    expect(html).toContain('Session 1');
    expect(html).toContain('Session checkmarks last while this page is open');
    expect(html).toContain('not admission or certification requirements');
  });
  it('renders a working project selector, expandable plan and actual export control', () => {
    const html = renderToStaticMarkup(<ProjectPlanner />);
    expect(html).toContain('Project to plan');
    expect(html).toContain('Public report analysis');
    expect(html).toContain('<summary');
    expect(html).toContain('Download project plan (.md)');
    expect(html).toContain('not evidence of completed work');
    expect(html).not.toContain('tests passing');
  });
  it('renders labelled mock interview controls, disabled blank review and a polite feedback region', () => {
    const html = renderToStaticMarkup(<ProfessionalPractice />);
    expect(html).toContain('Your practice answer');
    expect(html).toContain('<textarea');
    expect(html).toContain('aria-live="polite"');
    expect(html).toMatch(/<button[^>]*disabled=""/);
    expect(html).toContain('Research specialist');
    expect(html).toContain('not sent to AI');
    expect(html).toContain('GitHub account is not required');
  });
  it('filters official portal links to jobs and distinguishes local reminders from notifications', () => {
    const html = renderToStaticMarkup(<OpportunityDiscovery category="Job" savedOnly={false} />);
    expect(html).toContain('National Career Service');
    expect(html).not.toContain('National Scholarship Portal');
    expect(html).toContain('Directories, not live listings');
    expect(html).toContain('No background notifications');
    expect(html).toContain('role="status"');
  });
  it('renders an honest empty directory for an uncurated type rather than fake opportunities', () => {
    const html = renderToStaticMarkup(
      <OpportunityDiscovery category="Conference" savedOnly={false} />
    );
    expect(html).toContain('No verified portal is curated for this category yet');
    expect(html).toContain('We do not invent events');
  });
  it('does not show an unsaved discovery directory under the saved-only filter', () => {
    const html = renderToStaticMarkup(<OpportunityDiscovery category="All" savedOnly />);
    expect(html).not.toContain('Official discovery directory');
    expect(html).toContain('Your deadline reminders');
  });
});
