import { CATALOG, findCareer } from '../guidance/catalog';
import {
  asInterview,
  asProject,
  asTrack,
  careerModules,
  EXPLORING,
  explorationMilestones,
} from '../guidance/materials';
import { createGoalMilestones } from '../guidance/plans';
import { freshGuidance } from '../guidance/types';
import type { GuidanceProfile } from '../guidance/types';
import type { CareerDNA } from '../types/career';
import {
  DEFAULT_BACKEND_MILESTONES,
  DEFAULT_LEARNING_MODULES,
  ENGINEERING_PROJECTS,
  ENGINEERING_QUESTIONS,
  ENGINEERING_TRACKS,
  engineeringMilestones,
} from './engineering';
export {
  DEFAULT_LEARNING_MODULES,
  DEMO_OPPORTUNITIES,
  DISCOVERY_QUIZ_QUESTIONS,
  DEFAULT_BACKEND_MILESTONES,
  TRACK_MILESTONES,
} from './engineering';

const engineeringIds = new Set(ENGINEERING_TRACKS.map((t) => t.id));
export function isEngineeringTrack(id: string): boolean {
  return engineeringIds.has(id);
}
const otherCareers = CATALOG.filter((c) => !isEngineeringTrack(c.id));
export const CAREER_TRACKS = [...ENGINEERING_TRACKS, ...otherCareers.map(asTrack)];
export const PROJECT_IDEA_CATALOG = [...ENGINEERING_PROJECTS, ...CATALOG.map(asProject)];
export const INTERVIEW_PREP_QUESTIONS = [
  ...ENGINEERING_QUESTIONS,
  ...otherCareers.map(asInterview),
];
export function getMilestonesForTrack(
  id: string,
  demo = false,
  profile?: GuidanceProfile,
  routeId?: string
) {
  const career = findCareer(id);
  if (!career) return explorationMilestones();
  // Preserve the original detailed technical plan for existing engineering profiles.
  if (isEngineeringTrack(id) && (!profile || demo) && !routeId)
    return engineeringMilestones(id, demo);
  return createGoalMilestones(career, profile ?? freshGuidance(), routeId);
}
export function getLearningForTrack(id: string) {
  if (id === 'backend-engineering')
    return DEFAULT_LEARNING_MODULES.map((m) => ({
      ...m,
      topics: [...m.topics],
      status: 'Not Started' as const,
      completedHours: 0,
    }));
  return careerModules(findCareer(id));
}

export const ARJUN_DEMO_PERSONA: CareerDNA = {
  version: 1,
  isDemoPersona: true,
  onboardingCompleted: true,
  name: 'Arjun Sharma',
  academic: {
    degree: 'B.Tech',
    branch: 'CSE',
    year: 'Second year',
    cgpa: 7.4,
    institution: 'Demo Engineering Institute (Sample Profile)',
  },
  personalDetails: {
    location: 'Hyderabad, India',
    headline: 'Second-year B.Tech CSE student building Python & SQL backend systems',
    bio: 'Focusing on clean REST APIs, relational data modeling, and practical developer utilities while preparing for a backend engineering internship.',
    modePreference: 'hybrid',
  },
  interests: ['Backend Development', 'AI'],
  primaryGoal: 'Secure a backend development internship',
  targetTrackId: 'backend-engineering',
  dailyStudyHours: 2,
  skills: [
    {
      id: 'sk-c',
      name: 'C',
      category: 'Languages',
      level: 'Intermediate',
      proficiency: 58,
      notes: 'Strong grasp of loops, pointers, structs, and coursework labs.',
    },
    {
      id: 'sk-python',
      name: 'Python',
      category: 'Languages',
      level: 'Beginner',
      proficiency: 38,
      notes: 'Python basics — syntax, lists/dicts, functions; transitioning to OOP & APIs.',
    },
    {
      id: 'sk-html',
      name: 'HTML',
      category: 'Web & Frontend',
      level: 'Intermediate',
      proficiency: 65,
      notes: 'Semantic tags, forms, and structured static pages.',
    },
    {
      id: 'sk-css',
      name: 'CSS',
      category: 'Web & Frontend',
      level: 'Beginner',
      proficiency: 48,
      notes: 'Flexbox layouts and foundational styling.',
    },
  ],
  projects: [
    {
      id: 'proj-cli-expense',
      title: 'Hostel Expense CLI Tracker',
      description:
        'A beginner command-line utility built to log daily mess/hostel expenses, categorize entries, and summarize monthly totals using file-based storage.',
      skillsDemonstrated: ['C', 'Python'],
      status: 'Completed',
      complexity: 'Beginner',
      evidenceSummary: 'Working local CLI script with CSV export and input validation.',
      updatedAt: '2026-11-18',
    },
    {
      id: 'proj-notes-site',
      title: 'Semester CSE Notes Static Portal',
      description:
        'A beginner multi-page static website organizing second-year CSE lab handouts and exam formulas with clean navigation.',
      skillsDemonstrated: ['HTML', 'CSS'],
      status: 'Completed',
      complexity: 'Beginner',
      evidenceSummary: 'Responsive multi-page layout tested across desktop and mobile.',
      updatedAt: '2026-11-24',
    },
  ],
  milestones: DEFAULT_BACKEND_MILESTONES,
  learningModules: DEFAULT_LEARNING_MODULES,
  achievements: [
    {
      id: 'ach-1',
      title: 'Completed First-Year C Programming Lab with Distinction',
      category: 'Academic',
      dateLabel: 'Semester 2 (Demo)',
      description: 'Built foundational problem-solving habits in C arrays, pointers, and file I/O.',
    },
    {
      id: 'ach-2',
      title: 'Shipped 2 Beginner Self-Directed Projects',
      category: 'Technical',
      dateLabel: 'Semester 3 (Demo)',
      description:
        'Moved beyond classroom assignments by building a CLI tracker and static notes site.',
    },
  ],
  activities: [
    {
      id: 'act-1',
      action: 'Loaded Demo Persona: Arjun Sharma (B.Tech CSE, Second year)',
      module: 'profile',
      timestamp: 'Demo Baseline',
    },
    {
      id: 'act-2',
      action: 'Set primary goal: Secure a backend development internship',
      module: 'discover',
      timestamp: 'Demo Baseline',
    },
    {
      id: 'act-3',
      action: 'Started milestone: Upgrade Python from basics to OOP & modules',
      module: 'roadmap',
      timestamp: 'Demo Baseline',
    },
  ],
  savedOpportunityIds: ['opp-backend-intern-saas'],
  customOpportunities: [],
  applicationTracker: {
    'opp-backend-intern-saas': {
      status: 'Preparing',
      notes: 'Building FastAPI + SQL project before internship cycle.',
      updatedAt: '2026-12-02',
    },
  },
  agentMessages: [],
  quizAnswers: {},
  interviewCheckedIds: [],
  updatedAt: '2026-12-02T07:30:00.000Z',
};

export function createBlankCareerDNA(): CareerDNA {
  return {
    version: 1,
    isDemoPersona: false,
    onboardingCompleted: false,
    name: '',
    academic: { degree: 'Class 10', branch: '', year: '', cgpa: 0, institution: '' },
    guidance: freshGuidance(),
    personalDetails: {},
    interests: [],
    primaryGoal: '',
    targetTrackId: EXPLORING,
    dailyStudyHours: 2,
    skills: [],
    projects: [],
    milestones: explorationMilestones(),
    learningModules: careerModules(),
    achievements: [],
    activities: [],
    savedOpportunityIds: [],
    customOpportunities: [],
    applicationTracker: {},
    agentMessages: [],
    quizAnswers: {},
    interviewCheckedIds: [],
    updatedAt: new Date().toISOString(),
  };
}
