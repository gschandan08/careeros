import {
  ARJUN_DEMO_PERSONA,
  CAREER_TRACKS,
  DEFAULT_LEARNING_MODULES,
  getMilestonesForTrack,
} from '../data/demoPersona';
import type {
  AchievementItem,
  ActivityLogItem,
  AppRoute,
  CareerDNA,
  LearningModule,
  LearningStatus,
  MilestonePhase,
  MilestoneStatus,
  ProjectComplexity,
  ProjectItem,
  ProjectStatus,
  RoadmapMilestone,
  SkillCategory,
  SkillItem,
} from '../types/career';
import { levelFromProficiency } from './careerCalculations';

const STORAGE_KEY = 'careeros_career_dna_v1';

const VALID_TRACK_IDS = new Set(CAREER_TRACKS.map((t) => t.id));
const VALID_SKILL_CATEGORIES = new Set<SkillCategory>([
  'Languages',
  'Backend & APIs',
  'Databases',
  'AI & Data',
  'Web & Frontend',
  'CS Fundamentals',
]);
const VALID_MILESTONE_PHASES = new Set<MilestonePhase>([
  'Foundation',
  'Core Engineering',
  'Projects & Proof',
  'Internship Readiness',
]);
const VALID_MILESTONE_STATUSES = new Set<MilestoneStatus>([
  'pending',
  'in_progress',
  'completed',
]);
const VALID_PROJECT_STATUSES = new Set<ProjectStatus>(['Planned', 'In Progress', 'Completed']);
const VALID_PROJECT_COMPLEXITIES = new Set<ProjectComplexity>([
  'Beginner',
  'Intermediate',
  'Production',
]);
const VALID_LEARNING_STATUSES = new Set<LearningStatus>([
  'Not Started',
  'In Progress',
  'Completed',
]);
const VALID_ACHIEVEMENT_CATS = new Set<AchievementItem['category']>([
  'Academic',
  'Technical',
  'Competition',
  'Community',
]);
const VALID_ROUTES = new Set<AppRoute>([
  'landing',
  'onboarding',
  'dashboard',
  'discover',
  'roadmap',
  'learn',
  'projects',
  'opportunities',
  'profile',
  'agent',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toFiniteNumber(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function sanitizeSkills(raw: unknown): SkillItem[] | null {
  if (!Array.isArray(raw)) return null;
  return raw
    .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.name === 'string' && item.name.trim().length > 0)
    .map((item, idx) => {
      const proficiency = Math.round(toFiniteNumber(item.proficiency, 40, 5, 100));
      const category = VALID_SKILL_CATEGORIES.has(item.category as SkillCategory)
        ? (item.category as SkillCategory)
        : 'Languages';
      return {
        id: typeof item.id === 'string' && item.id ? item.id : `sk-restored-${idx}`,
        name: (item.name as string).trim(),
        category,
        proficiency,
        level: levelFromProficiency(proficiency),
        notes: typeof item.notes === 'string' ? item.notes : undefined,
      };
    });
}

function sanitizeMilestones(raw: unknown, trackId: string): RoadmapMilestone[] | null {
  if (!Array.isArray(raw)) return null;
  const cleaned = raw
    .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.title === 'string' && item.title.trim().length > 0)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `ms-restored-${idx}`,
      phase: VALID_MILESTONE_PHASES.has(item.phase as MilestonePhase)
        ? (item.phase as MilestonePhase)
        : 'Core Engineering',
      title: (item.title as string).trim(),
      description: typeof item.description === 'string' ? item.description : '',
      targetWeek: typeof item.targetWeek === 'string' && item.targetWeek ? item.targetWeek : 'Flexible',
      estimatedHours: Math.round(toFiniteNumber(item.estimatedHours, 12, 1, 200)),
      status: VALID_MILESTONE_STATUSES.has(item.status as MilestoneStatus)
        ? (item.status as MilestoneStatus)
        : 'pending',
      linkedSkills: toStringArray(item.linkedSkills),
      trackId: typeof item.trackId === 'string' ? item.trackId : trackId,
      isCustom: typeof item.isCustom === 'boolean' ? item.isCustom : undefined,
    }));

  return cleaned.length > 0 ? cleaned : null;
}

function sanitizeLearningModules(raw: unknown): LearningModule[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_LEARNING_MODULES.map((lm) => ({ ...lm, topics: [...lm.topics] }));
  }
  const cleaned = raw
    .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.title === 'string' && item.title.trim().length > 0)
    .map((item, idx) => {
      const estimatedHours = Math.round(toFiniteNumber(item.estimatedHours, 16, 1, 200));
      const completedHours = Math.round(toFiniteNumber(item.completedHours, 0, 0, estimatedHours));
      const priority: LearningModule['priority'] =
        item.priority === 'Core' || item.priority === 'Recommended' || item.priority === 'Stretch'
          ? item.priority
          : 'Recommended';
      return {
        id: typeof item.id === 'string' && item.id ? item.id : `lm-restored-${idx}`,
        title: (item.title as string).trim(),
        skillName:
          typeof item.skillName === 'string' && item.skillName.trim()
            ? item.skillName.trim()
            : 'Core Skill',
        category: VALID_SKILL_CATEGORIES.has(item.category as SkillCategory)
          ? (item.category as SkillCategory)
          : 'CS Fundamentals',
        priority,
        estimatedHours,
        completedHours,
        status: VALID_LEARNING_STATUSES.has(item.status as LearningStatus)
          ? (item.status as LearningStatus)
          : 'Not Started',
        summary: typeof item.summary === 'string' ? item.summary : '',
        topics: toStringArray(item.topics),
      };
    });

  return cleaned.length > 0
    ? cleaned
    : DEFAULT_LEARNING_MODULES.map((lm) => ({ ...lm, topics: [...lm.topics] }));
}

function sanitizeProjects(raw: unknown): ProjectItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.title === 'string' && item.title.trim().length > 0)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `proj-restored-${idx}`,
      title: (item.title as string).trim(),
      description: typeof item.description === 'string' ? item.description : '',
      skillsDemonstrated: toStringArray(item.skillsDemonstrated),
      status: VALID_PROJECT_STATUSES.has(item.status as ProjectStatus)
        ? (item.status as ProjectStatus)
        : 'In Progress',
      complexity: VALID_PROJECT_COMPLEXITIES.has(item.complexity as ProjectComplexity)
        ? (item.complexity as ProjectComplexity)
        : 'Beginner',
      evidenceSummary: typeof item.evidenceSummary === 'string' ? item.evidenceSummary : '',
      updatedAt:
        typeof item.updatedAt === 'string' && item.updatedAt
          ? item.updatedAt
          : new Date().toISOString().slice(0, 10),
    }));
}

function sanitizeAchievements(raw: unknown): AchievementItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.title === 'string' && item.title.trim().length > 0)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `ach-restored-${idx}`,
      title: (item.title as string).trim(),
      category: VALID_ACHIEVEMENT_CATS.has(item.category as AchievementItem['category'])
        ? (item.category as AchievementItem['category'])
        : 'Technical',
      dateLabel: typeof item.dateLabel === 'string' ? item.dateLabel : 'Recorded',
      description: typeof item.description === 'string' ? item.description : '',
    }));
}

function sanitizeActivities(raw: unknown): ActivityLogItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.action === 'string')
    .slice(0, 20)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `act-restored-${idx}`,
      action: item.action as string,
      module: VALID_ROUTES.has(item.module as AppRoute) ? (item.module as AppRoute) : 'dashboard',
      timestamp: typeof item.timestamp === 'string' ? item.timestamp : 'Saved',
    }));
}

export function sanitizeCareerDNA(raw: unknown): CareerDNA {
  if (!isPlainObject(raw)) {
    return ARJUN_DEMO_PERSONA;
  }

  // Require at least a valid string name and recognizable profile shape
  if (typeof raw.name !== 'string') {
    return ARJUN_DEMO_PERSONA;
  }

  const targetTrackId =
    typeof raw.targetTrackId === 'string' && VALID_TRACK_IDS.has(raw.targetTrackId)
      ? raw.targetTrackId
      : ARJUN_DEMO_PERSONA.targetTrackId;

  const rawAcademic = isPlainObject(raw.academic) ? raw.academic : {};
  const sanitizedSkills = sanitizeSkills(raw.skills);
  const sanitizedMilestones = sanitizeMilestones(raw.milestones, targetTrackId);

  if (sanitizedSkills === null) {
    return ARJUN_DEMO_PERSONA;
  }

  const isDemoPersona =
    typeof raw.isDemoPersona === 'boolean' ? raw.isDemoPersona : false;

  return {
    version: 1,
    isDemoPersona,
    onboardingCompleted:
      typeof raw.onboardingCompleted === 'boolean' ? raw.onboardingCompleted : true,
    name: raw.name.trim() || ARJUN_DEMO_PERSONA.name,
    academic: {
      degree:
        typeof rawAcademic.degree === 'string' && rawAcademic.degree.trim()
          ? rawAcademic.degree
          : ARJUN_DEMO_PERSONA.academic.degree,
      branch:
        typeof rawAcademic.branch === 'string' && rawAcademic.branch.trim()
          ? rawAcademic.branch
          : ARJUN_DEMO_PERSONA.academic.branch,
      year:
        typeof rawAcademic.year === 'string' && rawAcademic.year.trim()
          ? rawAcademic.year
          : ARJUN_DEMO_PERSONA.academic.year,
      cgpa: toFiniteNumber(rawAcademic.cgpa, ARJUN_DEMO_PERSONA.academic.cgpa, 0, 10),
      institution:
        typeof rawAcademic.institution === 'string'
          ? rawAcademic.institution
          : ARJUN_DEMO_PERSONA.academic.institution,
    },
    interests:
      Array.isArray(raw.interests) && toStringArray(raw.interests).length > 0
        ? toStringArray(raw.interests)
        : [...ARJUN_DEMO_PERSONA.interests],
    primaryGoal:
      typeof raw.primaryGoal === 'string'
        ? raw.primaryGoal
        : ARJUN_DEMO_PERSONA.primaryGoal,
    targetTrackId,
    dailyStudyHours: toFiniteNumber(raw.dailyStudyHours, 2, 0.5, 12),
    skills: sanitizedSkills,
    projects: Array.isArray(raw.projects)
      ? sanitizeProjects(raw.projects)
      : isDemoPersona
        ? ARJUN_DEMO_PERSONA.projects
        : [],
    milestones:
      sanitizedMilestones ?? getMilestonesForTrack(targetTrackId, isDemoPersona),
    learningModules: sanitizeLearningModules(raw.learningModules),
    achievements: Array.isArray(raw.achievements)
      ? sanitizeAchievements(raw.achievements)
      : isDemoPersona
        ? ARJUN_DEMO_PERSONA.achievements
        : [],
    activities: Array.isArray(raw.activities) ? sanitizeActivities(raw.activities) : [],
    savedOpportunityIds: toStringArray(raw.savedOpportunityIds),
    updatedAt:
      typeof raw.updatedAt === 'string' && raw.updatedAt
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export function loadCareerDNA(): CareerDNA {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return ARJUN_DEMO_PERSONA;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return ARJUN_DEMO_PERSONA;
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizeCareerDNA(parsed);
  } catch {
    return ARJUN_DEMO_PERSONA;
  }
}

export function saveCareerDNA(dna: CareerDNA): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dna));
    return true;
  } catch {
    return false;
  }
}

export function clearCareerDNAStorage(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage restriction errors cleanly
  }
}
