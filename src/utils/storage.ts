import { findCareer } from '../guidance/catalog';
import { EXPLORING } from '../guidance/materials';
import { restoreGuidance } from '../guidance/restore';
import { OPPORTUNITY_CATEGORIES } from '../types/career';
import {
  ARJUN_DEMO_PERSONA,
  createBlankCareerDNA,
  CAREER_TRACKS,
  DEFAULT_LEARNING_MODULES,
  getMilestonesForTrack,
  getLearningForTrack,
} from '../data/demoPersona';
import { INDIA_PATHWAY_ROUTES } from '../data/indiaPathways';
import type {
  AcademicPathwaySelection,
  AchievementItem,
  ActivityLogItem,
  AgentActionSuggestion,
  AgentMessage,
  ApplicationStatus,
  ApplicationTrackEntry,
  AppRoute,
  CareerDNA,
  IndiaPathwayId,
  IndiaStageId,
  LearningModule,
  LearningStatus,
  MilestonePhase,
  MilestoneStatus,
  OpportunityCategory,
  OpportunityItem,
  PersonalDetails,
  ProjectComplexity,
  ProjectItem,
  ProjectStatus,
  RoadmapMilestone,
  SkillCategory,
  SkillItem,
  WorkModePreference,
} from '../types/career';
import { levelFromProficiency } from './careerCalculations';

export const STORAGE_KEY = 'careeros_career_dna_v1';

const VALID_TRACK_IDS = new Set([EXPLORING, ...CAREER_TRACKS.map((t) => t.id)]);
const VALID_SKILL_CATEGORIES = new Set<SkillCategory>([
  'Languages',
  'Backend & APIs',
  'Databases',
  'AI & Data',
  'Web & Frontend',
  'CS Fundamentals',
  'Professional Practice',
]);
const VALID_MILESTONE_PHASES = new Set<MilestonePhase>([
  'Foundation',
  'Core Engineering',
  'Core Practice',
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
const VALID_OPPORTUNITY_CATS = new Set<OpportunityCategory>(OPPORTUNITY_CATEGORIES);
const VALID_APP_STATUSES = new Set<ApplicationStatus>([
  'Saved',
  'Preparing',
  'Applied',
  'Interviewing',
  'Offer',
  'Archived',
]);
const VALID_WORK_MODES = new Set<WorkModePreference>([
  'remote',
  'hybrid',
  'onsite',
  'flexible',
]);
const VALID_PATHWAY_ROUTE_IDS = new Set<IndiaPathwayId>(
  INDIA_PATHWAY_ROUTES.map((route) => route.id)
);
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

function optionalText(value: unknown, maxLength = 300): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : undefined;
}

function optionalIsoDate(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed) && Number.isFinite(Date.parse(`${trimmed}T00:00:00Z`))) {
    return trimmed;
  }
  return undefined;
}

function optionalUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 300);
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`.slice(0, 300);
  return undefined;
}

function sanitizePersonalDetails(raw: unknown): PersonalDetails {
  if (!isPlainObject(raw)) return {};
  const modePreference = VALID_WORK_MODES.has(raw.modePreference as WorkModePreference)
    ? (raw.modePreference as WorkModePreference)
    : undefined;
  return {
    email: optionalText(raw.email, 120),
    phone: optionalText(raw.phone, 32),
    location: optionalText(raw.location, 120),
    headline: optionalText(raw.headline, 160),
    bio: optionalText(raw.bio, 500),
    githubUrl: optionalUrl(raw.githubUrl),
    linkedinUrl: optionalUrl(raw.linkedinUrl),
    portfolioUrl: optionalUrl(raw.portfolioUrl),
    modePreference,
    targetDate: optionalIsoDate(raw.targetDate),
  };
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

  return cleaned;
}

function sanitizeLearningModules(raw: unknown, fallback: () => LearningModule[]): LearningModule[] {
  if (!Array.isArray(raw)) return fallback();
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

  return cleaned;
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
      repoUrl: optionalUrl(item.repoUrl),
      demoUrl: optionalUrl(item.demoUrl),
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

function sanitizeCustomOpportunities(raw: unknown): OpportunityItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => isPlainObject(item) && typeof item.title === 'string' && item.title.trim().length > 0)
    .slice(0, 40)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `user-opp-${idx}`,
      title: (item.title as string).trim(),
      organization: optionalText(item.organization, 120) ?? 'Personal Opportunity',
      category: VALID_OPPORTUNITY_CATS.has(item.category as OpportunityCategory)
        ? (item.category as OpportunityCategory)
        : 'Internship',
      targetYears: toStringArray(item.targetYears),
      minCgpa:
        item.minCgpa !== undefined && item.minCgpa !== null && item.minCgpa !== ''
          ? toFiniteNumber(item.minCgpa, 0, 0, 10)
          : undefined,
      relevantSkills: toStringArray(item.relevantSkills),
      relevantTracks: toStringArray(item.relevantTracks).filter((id) => VALID_TRACK_IDS.has(id)),
      cycleNote: optionalText(item.cycleNote, 140) ?? 'User-added opportunity',
      mode: optionalText(item.mode, 80) ?? 'Unspecified',
      location: optionalText(item.location, 100),
      summary: optionalText(item.summary, 400) ?? '',
      isDemoSample: false,
      userUrl: optionalUrl(item.userUrl),
      userDeadline: optionalIsoDate(item.userDeadline),
    }));
}

function sanitizeApplicationTracker(raw: unknown): Record<string, ApplicationTrackEntry> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, ApplicationTrackEntry> = Object.create(null);
  for (const [key, value] of Object.entries(raw)) {
    if (!key.trim() || !isPlainObject(value)) continue;
    if (!VALID_APP_STATUSES.has(value.status as ApplicationStatus)) continue;
    result[key] = {
      status: value.status as ApplicationStatus,
      deadline: optionalIsoDate(value.deadline),
      notes: optionalText(value.notes, 300),
      updatedAt:
        typeof value.updatedAt === 'string' && value.updatedAt
          ? value.updatedAt
          : new Date().toISOString().slice(0, 10),
    };
  }
  return result;
}

function sanitizeAgentMessages(raw: unknown): AgentMessage[] {
  if (!Array.isArray(raw)) return [];
  const validActionTypes = new Set<AgentActionSuggestion['action_type']>([
    'navigate',
    'run_engine',
    'create_draft',
    'practice_task',
    'verify_external',
  ]);
  const validActionRoutes = new Set(['discover', 'roadmap', 'learn', 'projects', 'opportunities', 'profile']);
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        isPlainObject(item) &&
        (item.sender === 'user' || item.sender === 'agent') &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0
    )
    .slice(-40)
    .map((item, idx) => {
      const actions: AgentActionSuggestion[] | undefined = Array.isArray(item.suggestedActions)
        ? item.suggestedActions
            .filter(
              (a): a is Record<string, unknown> =>
                isPlainObject(a) &&
                validActionTypes.has(a.action_type as AgentActionSuggestion['action_type']) &&
                typeof a.title === 'string' &&
                typeof a.description === 'string'
            )
            .slice(0, 3)
            .map((a) => ({
              action_type: a.action_type as AgentActionSuggestion['action_type'],
              title: a.title as string,
              description: a.description as string,
              target_route:
                typeof a.target_route === 'string' && validActionRoutes.has(a.target_route)
                  ? (a.target_route as AgentActionSuggestion['target_route'])
                  : null,
              requires_confirmation: Boolean(a.requires_confirmation),
            }))
        : undefined;

      return {
        id: typeof item.id === 'string' && item.id ? item.id : `msg-restored-${idx}`,
        sender: item.sender as 'user' | 'agent',
        content: (item.content as string).slice(0, 2200),
        timestamp: typeof item.timestamp === 'string' ? item.timestamp : 'Saved',
        source: item.source === 'ai' || item.source === 'gemini'
          ? 'ai'
          : item.source === 'fallback'
            ? 'fallback'
            : undefined,
        fallbackReason:
          typeof item.fallbackReason === 'string' && item.fallbackReason.trim()
            ? item.fallbackReason.trim().slice(0, 500)
            : undefined,
        intent: typeof item.intent === 'string' ? item.intent : undefined,
        confidence:
          item.confidence === 'low' || item.confidence === 'medium' || item.confidence === 'high'
            ? item.confidence
            : undefined,
        evidenceRefs: Array.isArray(item.evidenceRefs) ? toStringArray(item.evidenceRefs) : undefined,
        uncertainties: Array.isArray(item.uncertainties) ? toStringArray(item.uncertainties) : undefined,
        clarifyingQuestions: Array.isArray(item.clarifyingQuestions)
          ? toStringArray(item.clarifyingQuestions).slice(0, 2)
          : undefined,
        suggestedActions: actions,
        safetyFlags: Array.isArray(item.safetyFlags) ? toStringArray(item.safetyFlags) : undefined,
      };
    });
}

function sanitizeStringRecord(raw: unknown): Record<string, string> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, string> = Object.create(null);
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'string' && v.trim()) {
      result[k] = v.trim();
    }
  }
  return result;
}

function sanitizePathwaySelection(raw: unknown): AcademicPathwaySelection | undefined {
  if (!isPlainObject(raw)) return undefined;
  if (typeof raw.routeId !== 'string' || !VALID_PATHWAY_ROUTE_IDS.has(raw.routeId as IndiaPathwayId)) {
    return undefined;
  }
  const route = INDIA_PATHWAY_ROUTES.find((item) => item.id === raw.routeId);
  if (!route) return undefined;
  const validStageIds = new Set<IndiaStageId>(route.stages.map((s) => s.id));
  const currentStageId =
    typeof raw.currentStageId === 'string' && validStageIds.has(raw.currentStageId as IndiaStageId)
      ? (raw.currentStageId as IndiaStageId)
      : route.stages[0].id;
  const rawTarget =
    typeof raw.targetStageId === 'string' && validStageIds.has(raw.targetStageId as IndiaStageId)
      ? (raw.targetStageId as IndiaStageId)
      : route.defaultTargetStageId;
  const currentIdx = route.stages.findIndex((s) => s.id === currentStageId);
  const targetIdx = route.stages.findIndex((s) => s.id === rawTarget);
  return {
    routeId: route.id,
    currentStageId,
    targetStageId: targetIdx < currentIdx ? currentStageId : rawTarget,
  };
}

export function sanitizeCareerDNA(raw: unknown): CareerDNA {
  if (!isPlainObject(raw)) {
    return createBlankCareerDNA();
  }

  // Require at least a valid string name and recognizable profile shape
  if (typeof raw.name !== 'string') {
    return createBlankCareerDNA();
  }

  const targetTrackId =
    typeof raw.targetTrackId === 'string' && VALID_TRACK_IDS.has(raw.targetTrackId)
      ? raw.targetTrackId
      : raw.isDemoPersona === true ? ARJUN_DEMO_PERSONA.targetTrackId : EXPLORING;

  const guidance = restoreGuidance(raw.guidance);
  const educationRouteId = findCareer(targetTrackId)?.routes.find(r => r.id === raw.educationRouteId)?.id;
  const rawAcademic = isPlainObject(raw.academic) ? raw.academic : {};
  const sanitizedSkills = sanitizeSkills(raw.skills);
  const sanitizedMilestones = sanitizeMilestones(raw.milestones, targetTrackId);

  if (sanitizedSkills === null) {
    return createBlankCareerDNA();
  }

  const isDemoPersona =
    typeof raw.isDemoPersona === 'boolean' ? raw.isDemoPersona : false;

  return {
    version: 1,
    isDemoPersona,
    onboardingCompleted:
      typeof raw.onboardingCompleted === 'boolean' ? raw.onboardingCompleted : true,
    name: raw.name.trim() || (isDemoPersona ? ARJUN_DEMO_PERSONA.name : raw.onboardingCompleted === false ? '' : 'Student'),
    academic: {
      degree:
        typeof rawAcademic.degree === 'string' && rawAcademic.degree.trim()
          ? rawAcademic.degree.trim()
          : isDemoPersona
            ? ARJUN_DEMO_PERSONA.academic.degree
            : 'Not specified',
      branch:
        typeof rawAcademic.branch === 'string' && rawAcademic.branch.trim()
          ? rawAcademic.branch.trim()
          : isDemoPersona
            ? ARJUN_DEMO_PERSONA.academic.branch
            : '',
      year:
        typeof rawAcademic.year === 'string' && rawAcademic.year.trim()
          ? rawAcademic.year.trim()
          : isDemoPersona
            ? ARJUN_DEMO_PERSONA.academic.year
            : '',
      cgpa: toFiniteNumber(rawAcademic.cgpa, isDemoPersona ? ARJUN_DEMO_PERSONA.academic.cgpa : 0, 0, 10),
      institution:
        typeof rawAcademic.institution === 'string'
          ? rawAcademic.institution
          : isDemoPersona
            ? ARJUN_DEMO_PERSONA.academic.institution
            : '',
    },
    pathway: sanitizePathwaySelection(raw.pathway), guidance, educationRouteId,
    milestoneHistory: sanitizeMilestones(raw.milestoneHistory, targetTrackId) ?? [],
    learningHistory: sanitizeLearningModules(raw.learningHistory, () => []),
    personalDetails: sanitizePersonalDetails(raw.personalDetails),
    interests:
      Array.isArray(raw.interests)
        ? toStringArray(raw.interests)
        : isDemoPersona
          ? [...ARJUN_DEMO_PERSONA.interests]
          : [],
    primaryGoal:
      typeof raw.primaryGoal === 'string'
        ? raw.primaryGoal.trim()
        : isDemoPersona
          ? ARJUN_DEMO_PERSONA.primaryGoal
          : '',
    targetTrackId,
    dailyStudyHours: toFiniteNumber(raw.dailyStudyHours, 2, 0.5, 12),
    skills: sanitizedSkills,
    projects: Array.isArray(raw.projects)
      ? sanitizeProjects(raw.projects)
      : isDemoPersona
        ? ARJUN_DEMO_PERSONA.projects
        : [],
    milestones:
      sanitizedMilestones ?? getMilestonesForTrack(targetTrackId, isDemoPersona, guidance, educationRouteId),
    learningModules: sanitizeLearningModules(raw.learningModules, () => isDemoPersona ? DEFAULT_LEARNING_MODULES : getLearningForTrack(targetTrackId)),
    achievements: Array.isArray(raw.achievements)
      ? sanitizeAchievements(raw.achievements)
      : isDemoPersona
        ? ARJUN_DEMO_PERSONA.achievements
        : [],
    activities: Array.isArray(raw.activities) ? sanitizeActivities(raw.activities) : [],
    savedOpportunityIds: toStringArray(raw.savedOpportunityIds),
    customOpportunities: sanitizeCustomOpportunities(raw.customOpportunities),
    applicationTracker: sanitizeApplicationTracker(raw.applicationTracker),
    agentMessages: sanitizeAgentMessages(raw.agentMessages),
    quizAnswers: sanitizeStringRecord(raw.quizAnswers),
    interviewCheckedIds: toStringArray(raw.interviewCheckedIds),
    updatedAt:
      typeof raw.updatedAt === 'string' && raw.updatedAt
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export function validateImportedCareerDNA(raw: unknown): { ok: true; data: CareerDNA } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Imported file must be a JSON object.' };
  }
  if (typeof raw.name !== 'string' || !raw.name.trim() || !Array.isArray(raw.skills)) {
    return { ok: false, error: 'Missing required Career DNA fields (name and skills array).' };
  }
  if (raw.version !== undefined && raw.version !== 1) {
    return { ok: false, error: 'Unsupported Career DNA backup version.' };
  }
  if (raw.academic !== undefined && !isPlainObject(raw.academic)) {
    return { ok: false, error: 'Invalid academic section in Career DNA backup.' };
  }
  if (
    raw.targetTrackId !== undefined &&
    (typeof raw.targetTrackId !== 'string' || !VALID_TRACK_IDS.has(raw.targetTrackId))
  ) {
    return { ok: false, error: 'Unsupported targetTrackId in Career DNA backup.' };
  }
  const sanitized = sanitizeCareerDNA({ ...raw, isDemoPersona: false });
  return { ok: true, data: sanitized };
}

export function loadCareerDNA(): CareerDNA {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createBlankCareerDNA();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createBlankCareerDNA();
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizeCareerDNA(parsed);
  } catch {
    return createBlankCareerDNA();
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
