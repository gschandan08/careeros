import { describe, expect, it } from 'vitest';
import type { CareerEntry } from './types';
import type { ApplicationStatus, OpportunityItem } from '../types/career';
import {
  deadlineReminder,
  getDeadlineReminders,
  getMockInterviewPrompts,
  getPracticePlan,
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_DIRECTORY,
  portfolioFeedback,
  projectDevelopmentPlan,
  reviewPracticeAnswer,
  safeWebUrl,
} from './practice';

const career: CareerEntry = {
  id: 'community-research',
  title: 'Community researcher',
  domain: 'Social sciences',
  description: 'Study community questions.',
  interests: ['Society'],
  strengths: ['Listening'],
  subjects: ['Social science'],
  skills: ['Research methods', 'Communication'],
  routes: [],
  project: {
    title: 'Public service access study',
    task: 'Compare public reports on access to a local service.',
    deliverable: 'An evidence brief with citations and limitations.',
  },
  resource: { title: 'Official public reports', url: 'https://www.ncs.gov.in/' },
  sectors: ['Public services', 'Research'],
  progression: 'Develop research expertise.',
};
const now = new Date(2026, 11, 4, 12);
function opportunity(id: string, deadline?: string): OpportunityItem {
  return {
    id,
    title: `User role ${id}`,
    category: 'Job',
    organization: 'User-entered host',
    targetYears: [],
    relevantSkills: [],
    relevantTracks: [],
    cycleNote: 'User-entered',
    mode: 'Unspecified',
    summary: 'Requirements pending verification.',
    isDemoSample: false,
    userDeadline: deadline,
  };
}

describe('catalog-driven practical guidance', () => {
  it('uses the selected career assignment, skills and authoritative resource', () => {
    const plan = getPracticePlan(career);
    expect(plan.title).toBe(career.project.title);
    expect(plan.task).toBe(career.project.task);
    expect(plan.deliverable).toBe(career.project.deliverable);
    expect(plan.resource).toBe(career.resource);
    expect(plan.sessions[1].task).toBe(career.project.task);
    expect(plan.skills).toEqual(career.skills);
  });
  it('provides useful undecided practice rather than defaulting to software', () => {
    const plan = getPracticePlan();
    expect(plan.task).toContain('Choose two careers');
    expect(plan.skills).not.toContain('Software Engineering');
    expect(plan.resource).toBeUndefined();
  });
  it('adds supervision and qualification boundaries for regulated work', () => {
    const regulated = {
      ...career,
      routes: [
        {
          id: 'regulated',
          title: 'Licensed route',
          qualification: 'Qualification',
          entryStage: 'intermediate' as const,
          subjects: [],
          exams: [],
          duration: 'Verify with regulator',
          steps: [],
          source: career.resource,
          regulated: true,
        },
      ],
    };
    expect(getPracticePlan(regulated).safety).toContain('do not diagnose');
    expect(getPracticePlan(regulated).safety).toContain('not a professional qualification');
  });
  it('generates a development draft without claiming completed tests or work', () => {
    const plan = projectDevelopmentPlan(
      {
        title: 'My report',
        description: 'Study public data',
        skillsDemonstrated: ['Source checking'],
        evidenceSummary: '',
      },
      career
    );
    expect(plan).toContain('not evidence of completed work');
    expect(plan).toContain(career.project.deliverable);
    expect(plan).toContain('Never invent results');
    expect(plan).toContain('None recorded');
    expect(plan).toContain('For other fields:');
  });
  it('uses career-specific mock questions and safe exploration prompts', () => {
    expect(getMockInterviewPrompts(career)[0]).toContain('Community researcher');
    expect(getMockInterviewPrompts(career)[1]).toContain('Research methods');
    expect(getMockInterviewPrompts(career)[2]).toContain('Public service access study');
    expect(getMockInterviewPrompts()[0]).toContain('Compare two careers');
  });
});

describe('transparent practice and portfolio feedback', () => {
  it('does not interpret blank answers as preparation', () => {
    expect(reviewPracticeAnswer('  ').every((item) => !item.present)).toBe(true);
  });
  it('detects structure signals but exposes advice rather than hiring or factual claims', () => {
    const result = reviewPracticeAnswer(
      'The task was to compare service access. I researched public reports. The evidence was a source checklist. Next I would improve the limitations section.'
    );
    expect(result.map((item) => item.present)).toEqual([true, true, true, true]);
    expect(result.map((item) => item.advice).join(' ')).toContain('Do not invent numbers');
  });
  it('requires a personal action, not just team claims', () => {
    expect(reviewPracticeAnswer('We built a report and reviewed the data.')[1].present).toBe(false);
  });
  it('flags missing portfolio and skills without requiring GitHub', () => {
    const result = portfolioFeedback({ projects: [], skills: [] });
    expect(result.join(' ')).toContain('Complete a small project');
    expect(result.join(' ')).toContain('GitHub account is not required');
    expect(result.join(' ')).toContain('Record role-relevant skills');
  });
  it('accepts a non-software portfolio but still asks the user to verify claims', () => {
    const result = portfolioFeedback({
      projects: [
        {
          id: 'p',
          title: 'Report',
          description: 'Public source analysis',
          skillsDemonstrated: ['Research'],
          status: 'Completed',
          complexity: 'Beginner',
          evidenceSummary: 'Source checklist and actual teacher feedback',
          updatedAt: '',
          demoUrl: 'https://example.org/report',
        },
      ],
      skills: [
        {
          id: 's',
          name: 'Research',
          proficiency: 40,
          category: 'Professional Practice',
          level: 'Beginner',
        },
      ],
    });
    expect(result).toHaveLength(1);
    expect(result[0]).toContain('verify every claim');
  });
});

describe('safe external links and honest directory', () => {
  it.each([
    'javascript:alert(1)',
    'data:text/html,test',
    'ftp://example.org',
    '/relative',
    'not a URL',
    'https://user:password@example.org',
  ])('rejects unsafe or invalid URL %s', (url) => {
    expect(safeWebUrl(url)).toBeUndefined();
  });
  it('allows normal http and https links and tolerates absent values', () => {
    expect(safeWebUrl(' https://example.org/report ')).toBe('https://example.org/report');
    expect(safeWebUrl('http://example.org')).toBe('http://example.org/');
    expect(safeWebUrl()).toBeUndefined();
  });
  it('supports all requested opportunity types without creating fake events', () => {
    expect(OPPORTUNITY_CATEGORIES).toEqual(
      expect.arrayContaining([
        'Job',
        'Apprenticeship',
        'Internship',
        'Scholarship',
        'Fellowship',
        'Workshop',
        'Buildathon',
        'Ideathon',
        'Innovation Challenge',
        'Bootcamp',
        'Conference',
        'Industry Programme',
      ])
    );
    expect(new Set(OPPORTUNITY_CATEGORIES).size).toBe(OPPORTUNITY_CATEGORIES.length);
    for (const portal of OPPORTUNITY_DIRECTORY) {
      expect(safeWebUrl(portal.url)).toBe(portal.url);
      expect(portal.url).toMatch(/^https:\/\/[^/]+\/$/);
      expect(portal.categories.every((category) => OPPORTUNITY_CATEGORIES.includes(category))).toBe(
        true
      );
      expect(portal).not.toHaveProperty('deadline');
      expect(portal).not.toHaveProperty('eligibility');
    }
  });
});

describe('local, user-entered deadline reminders', () => {
  it.each([[undefined], [''], ['2026-02-30'], ['2026-13-01'], ['2026-2-03'], ['not a date']])(
    'rejects invalid deadline %s',
    (deadline) => {
      expect(deadlineReminder(deadline, now)).toBeUndefined();
    }
  );
  it('handles today, tomorrow, upcoming and overdue calendar dates', () => {
    expect(deadlineReminder('2026-12-04', now)).toEqual({ days: 0, label: 'Due today' });
    expect(deadlineReminder('2026-12-05', now)?.label).toBe('Due tomorrow');
    expect(deadlineReminder('2026-12-11', now)?.days).toBe(7);
    expect(deadlineReminder('2026-12-03', now)?.label).toContain('Deadline passed');
  });
  it('supports leap dates and year transitions', () => {
    expect(deadlineReminder('2028-02-29', new Date(2028, 1, 28, 23))?.days).toBe(1);
    expect(deadlineReminder('2027-01-01', new Date(2026, 11, 31, 23))?.days).toBe(1);
  });
  it('prioritises edited tracker dates, supports clearing and excludes sample deadlines', () => {
    const result = getDeadlineReminders(
      {
        customOpportunities: [
          opportunity('edited', '2027-01-01'),
          opportunity('cleared', '2026-12-04'),
          { ...opportunity('demo', '2026-12-04'), isDemoSample: true },
        ],
        applicationTracker: {
          edited: { status: 'Preparing', deadline: '2026-12-05', updatedAt: '' },
          cleared: { status: 'Saved', deadline: '', updatedAt: '' },
        },
      },
      now
    );
    expect(result.map((item) => item.id)).toEqual(['edited']);
  });
  it.each(['Archived', 'Offer'] as ApplicationStatus[])('excludes %s applications', (status) => {
    expect(
      getDeadlineReminders(
        {
          customOpportunities: [opportunity('a', '2026-12-04')],
          applicationTracker: { a: { status, updatedAt: '' } },
        },
        now
      )
    ).toEqual([]);
  });
  it('includes due within seven days and overdue, sorts chronologically, excludes distant dates', () => {
    const result = getDeadlineReminders(
      {
        customOpportunities: [
          opportunity('later', '2026-12-11'),
          opportunity('far', '2026-12-12'),
          opportunity('old', '2026-12-01'),
          opportunity('today', '2026-12-04'),
          opportunity('none'),
        ],
      },
      now
    );
    expect(result.map((item) => item.id)).toEqual(['old', 'today', 'later']);
  });
  it('is safe for profiles with no tracker or opportunities', () => {
    expect(getDeadlineReminders({}, now)).toEqual([]);
  });
});
