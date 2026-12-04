import type { CareerEntry } from './types';
import type { CareerDNA, OpportunityCategory, ProjectItem } from '../types/career';

export { OPPORTUNITY_CATEGORIES } from '../types/career';

export function safeWebUrl(value?: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

export function getPracticePlan(career?: CareerEntry) {
  return {
    title: career?.project.title ?? 'Compare two careers through a small evidence project',
    task:
      career?.project.task ??
      'Choose two careers from Discover. Read their official pathway sources and compare the daily work, qualifications, and skills. Record questions to ask a counsellor.',
    deliverable:
      career?.project.deliverable ??
      'A one-page comparison with source links, uncertainties, and one safe introductory activity for each career.',
    skills: career?.skills ?? ['Research', 'Critical thinking', 'Communication'],
    resource: career?.resource,
    sessions: [
      {
        title: 'Session 1 · Understand',
        task: career
          ? `Read the ${career.resource.title} resource. Write five key ideas and two questions about ${career.skills[0] ?? 'the role'}.`
          : 'Use Discover to compare two careers and read their official sources.',
      },
      {
        title: 'Session 2 · Practice',
        task:
          career?.project.task ??
          'Try a safe introductory activity and note what you enjoyed and found difficult.',
      },
      {
        title: 'Session 3 · Review',
        task: `Produce ${career?.project.deliverable ?? 'your comparison note'}. Ask a teacher or mentor to review it; record limitations and one improvement.`,
      },
    ],
    safety: career?.routes.some((route) => route.regulated)
      ? 'Use simulated or public information only. This practice is not a professional qualification: do not diagnose, treat, advise clients, or operate equipment without appropriate authorisation and supervision.'
      : 'Use public or consented information, cite sources, and avoid personal data. Seek supervision for fieldwork, equipment, or sensitive topics.',
  };
}

export function projectDevelopmentPlan(
  project: Pick<ProjectItem, 'title' | 'description' | 'skillsDemonstrated' | 'evidenceSummary'>,
  career?: CareerEntry
): string {
  return [
    `# Project development plan: ${project.title}`,
    '',
    'This is a planning draft, not evidence of completed work. Replace questions with your own observations.',
    '',
    '## 1. Define the scope',
    project.description,
    'Who is the audience? What is the smallest useful output? What is explicitly outside the scope?',
    '',
    '## 2. Research and safeguards',
    career
      ? `Starting resource: ${career.resource.title} — ${career.resource.url}`
      : 'Choose authoritative sources for your selected career.',
    getPracticePlan(career).safety,
    '',
    '## 3. Build a first version',
    `Practice skills: ${project.skillsDemonstrated.join(', ') || 'Select skills to demonstrate'}.`,
    career
      ? `Suggested output for this career: ${career.project.deliverable}`
      : 'Create a draft, prototype, analysis, design, or demonstration appropriate to your field.',
    'Split the work into three small tasks. Keep dated notes of decisions and changes.',
    '',
    '## 4. Validate',
    'Choose a review method: tests for software, source checks for research, audience feedback for design, or a supervised rubric for practical work.',
    'Record the actual observations, errors, limitations, and changes made. Never invent results or participants.',
    '',
    '## 5. Showcase',
    'Document the problem, your role, process, output, actual evidence, limitations, and next steps.',
    'For software: include setup instructions, tests and a safe public repository. For other fields: use a case study, report, images with consent, or a portfolio link.',
    `Current user-entered evidence note: ${project.evidenceSummary || 'None recorded'}`,
  ].join('\n');
}

export function getMockInterviewPrompts(career?: CareerEntry): string[] {
  return [
    career
      ? `Why are you exploring ${career.title}, and what do you understand about work in ${career.sectors.join(', ')}?`
      : 'Compare two careers you are exploring. What attracts you and what do you still need to verify?',
    career
      ? `Explain how you would use ${career.skills.slice(0, 2).join(' and ')} in a small practical task.`
      : 'Describe a skill you practised and how you checked your understanding.',
    career
      ? `Walk through your ${career.project.title} work: the problem, your own actions, evidence, and limitations.`
      : 'Walk through a project or learning activity: the problem, your actions, evidence, and limitations.',
    'Describe a time you received feedback. What did you change, and what would you improve next?',
    'What ethical or safety issue could arise in this work, and when would you ask a qualified supervisor for help?',
  ];
}

export interface PracticeFeedback {
  label: string;
  present: boolean;
  advice: string;
}
export function reviewPracticeAnswer(answer: string): PracticeFeedback[] {
  const text = answer.trim();
  return [
    {
      label: 'Context',
      present: /\b(problem|goal|task|challenge|audience|situation)\b/i.test(text),
      advice: 'State the specific problem, audience, or goal before giving details.',
    },
    {
      label: 'Your actions',
      present:
        /\bI\s+(researched|created|built|tested|compared|designed|analysed|analyzed|reviewed|wrote|interviewed|changed|checked|learned|practised|practiced)\b/i.test(
          text
        ),
      advice: 'Explain what you personally did, rather than claiming the whole team’s work.',
    },
    {
      label: 'Evidence',
      present:
        /\b(evidence|feedback|source|result|observed|measured|test|tested|review|data)\b/i.test(
          text
        ),
      advice:
        'Point to an actual source, output, observation, or reviewer comment. Do not invent numbers.',
    },
    {
      label: 'Reflection',
      present:
        /\b(improve|limitation|learned|next|change|supervis|safety|consent|uncertain)\w*\b/i.test(
          text
        ),
      advice: 'Name a limitation, safety boundary, or concrete improvement.',
    },
  ];
}

export function portfolioFeedback(
  dna: Pick<CareerDNA, 'projects' | 'skills' | 'personalDetails'>
): string[] {
  const completed = dna.projects.filter((project) => project.status === 'Completed');
  const feedback: string[] = [];
  if (!completed.length)
    feedback.push(
      'Complete a small project before presenting it as finished work. Planned projects can be shown as work in progress.'
    );
  if (dna.projects.some((project) => !project.evidenceSummary.trim()))
    feedback.push(
      'Add your actual methods, outcomes, limitations, and contribution to each project evidence note.'
    );
  if (
    !dna.projects.some((project) => safeWebUrl(project.demoUrl) || safeWebUrl(project.repoUrl)) &&
    !safeWebUrl(dna.personalDetails?.portfolioUrl)
  )
    feedback.push(
      'Add a safe public portfolio, report, demo, or repository link after checking privacy and permissions. A GitHub account is not required for non-software work.'
    );
  if (!dna.skills.length)
    feedback.push(
      'Record role-relevant skills and the evidence behind your self-reported proficiency.'
    );
  feedback.push(
    'Before sharing: verify every claim, remove sensitive information, describe your own contribution, and ask a mentor to review relevance to the role.'
  );
  return feedback;
}

// Official portal pages inspected during implementation. These are directories,
// never assertions of current openings, deadlines, or individual eligibility.
export const OPPORTUNITY_DIRECTORY: {
  id: string;
  title: string;
  url: string;
  categories: OpportunityCategory[];
  description: string;
}[] = [
  {
    id: 'ncs',
    title: 'National Career Service',
    url: 'https://www.ncs.gov.in/',
    categories: ['Job', 'Internship', 'Apprenticeship', 'Industry Programme'],
    description:
      'Search employment across sectors, career services, job fairs, skill providers, and apprenticeship scheme information. Verify employer and role-specific requirements on the original posting.',
  },
  {
    id: 'aicte',
    title: 'AICTE National Internship Portal',
    url: 'https://internship.aicte-india.org/',
    categories: ['Internship', 'Industry Programme'],
    description:
      'Explore internship programmes by sector. Check the host, institution requirements, work conditions, and dates before applying.',
  },
  {
    id: 'nsp',
    title: 'National Scholarship Portal',
    url: 'https://scholarships.gov.in/',
    categories: ['Scholarship', 'Fellowship'],
    description:
      'Read scholarship and fellowship scheme information, eligibility, required documents, and the current application cycle on the official portal.',
  },
  {
    id: 'mygov',
    title: 'MyGov Innovate India',
    url: 'https://innovateindia.mygov.in/',
    categories: ['Competition', 'Innovation Challenge', 'Ideathon'],
    description:
      'Discover public innovation initiatives and challenges. Individual initiative pages define participation rules and current deadlines.',
  },
];

export interface DeadlineReminder {
  id: string;
  title: string;
  deadline: string;
  days: number;
  label: string;
}
export function deadlineReminder(
  deadline: string | undefined,
  now: Date = new Date()
): { days: number; label: string } | undefined {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return undefined;
  const target = new Date(`${deadline}T00:00:00Z`);
  if (!Number.isFinite(target.getTime()) || target.toISOString().slice(0, 10) !== deadline)
    return undefined;
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((target.getTime() - today) / 86_400_000);
  return {
    days,
    label:
      days < 0
        ? `Deadline passed ${Math.abs(days)} day(s) ago`
        : days === 0
          ? 'Due today'
          : days === 1
            ? 'Due tomorrow'
            : `Due in ${days} days`,
  };
}

export function getDeadlineReminders(
  dna: Pick<CareerDNA, 'customOpportunities' | 'applicationTracker'>,
  now: Date = new Date()
): DeadlineReminder[] {
  return (dna.customOpportunities ?? [])
    .flatMap((opportunity) => {
      const entry = dna.applicationTracker?.[opportunity.id];
      if (opportunity.isDemoSample || entry?.status === 'Archived' || entry?.status === 'Offer')
        return [];
      const deadline = entry?.deadline ?? opportunity.userDeadline;
      const reminder = deadlineReminder(deadline, now);
      return reminder && deadline && reminder.days <= 7
        ? [{ id: opportunity.id, title: opportunity.title, deadline, ...reminder }]
        : [];
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
}
