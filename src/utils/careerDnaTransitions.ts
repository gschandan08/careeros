import {
  ARJUN_DEMO_PERSONA,
  CAREER_TRACKS,
  DEFAULT_LEARNING_MODULES,
  getMilestonesForTrack,
} from '../data/demoPersona';
import {
  getIndiaPathway,
  inferPathwayFromAcademic,
  resolvePathwaySelection,
} from '../data/indiaPathways';
import type {
  AcademicPathwaySelection,
  AchievementItem,
  AgentMessage,
  ApplicationStatus,
  CareerDNA,
  LearningStatus,
  MilestoneStatus,
  OpportunityItem,
  PersonalDetails,
  ProjectItem,
  RoadmapMilestone,
  SkillCategory,
  SkillItem,
} from '../types/career';
import { levelFromProficiency } from './careerCalculations';

export interface OnboardingPayload {
  name: string;
  degree: string;
  branch: string;
  year: string;
  cgpa: number;
  institution: string;
  personalDetails?: Partial<PersonalDetails>;
  interests: string[];
  primaryGoal: string;
  targetTrackId: string;
  dailyStudyHours: number;
  skills: SkillItem[];
}

export interface BasicProfileUpdate {
  name?: string;
  primaryGoal?: string;
  dailyStudyHours?: number;
  interests?: string[];
  academic?: Partial<CareerDNA['academic']>;
  personalDetails?: Partial<PersonalDetails>;
}

export interface SkillUpsertPayload {
  id?: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  notes?: string;
}

export interface LearningModuleUpdate {
  status?: LearningStatus;
  completedHours?: number;
}

export interface ApplicationStatusUpdate {
  status: ApplicationStatus;
  deadline?: string;
  notes?: string;
}

function defaultId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
}

function defaultIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function applyOnboardingTransition(prev: CareerDNA, payload: OnboardingPayload): CareerDNA {
  const wasDemo = prev.isDemoPersona;
  const trackChanged = prev.targetTrackId !== payload.targetTrackId;
  const shouldRegenerateRoadmap = wasDemo || trackChanged || prev.milestones.length === 0;

  const nextMilestones = shouldRegenerateRoadmap
    ? [
        ...getMilestonesForTrack(payload.targetTrackId),
        ...(wasDemo ? [] : prev.milestones.filter((m) => m.isCustom)),
      ]
    : prev.milestones;

  const nextLearningModules = wasDemo
    ? DEFAULT_LEARNING_MODULES.map((lm) => ({
        ...lm,
        topics: [...lm.topics],
        completedHours: 0,
        status: 'Not Started' as const,
      }))
    : prev.learningModules.length > 0
      ? prev.learningModules
      : DEFAULT_LEARNING_MODULES.map((lm) => ({ ...lm, topics: [...lm.topics] }));

  return {
    ...prev,
    isDemoPersona: false,
    onboardingCompleted: true,
    name: payload.name.trim(),
    academic: {
      degree: payload.degree,
      branch: payload.branch,
      year: payload.year,
      cgpa: payload.cgpa,
      institution: payload.institution.trim() || '',
    },
    pathway: inferPathwayFromAcademic({
      degree: payload.degree,
      branch: payload.branch,
      year: payload.year,
      cgpa: payload.cgpa,
      institution: payload.institution.trim() || '',
    }),
    personalDetails: {
      ...(wasDemo ? {} : prev.personalDetails),
      ...payload.personalDetails,
    },
    interests: payload.interests,
    primaryGoal: payload.primaryGoal.trim(),
    targetTrackId: payload.targetTrackId,
    dailyStudyHours: payload.dailyStudyHours,
    skills: payload.skills,
    projects: wasDemo ? [] : prev.projects,
    achievements: wasDemo ? [] : prev.achievements,
    savedOpportunityIds: wasDemo ? [] : prev.savedOpportunityIds,
    customOpportunities: wasDemo ? [] : (prev.customOpportunities ?? []),
    applicationTracker: wasDemo ? {} : (prev.applicationTracker ?? {}),
    agentMessages: wasDemo ? [] : (prev.agentMessages ?? []),
    milestones: nextMilestones,
    learningModules: nextLearningModules,
  };
}

export function applyBasicProfileUpdate(prev: CareerDNA, updates: BasicProfileUpdate): CareerDNA {
  return {
    ...prev,
    isDemoPersona: false,
    name: updates.name !== undefined ? updates.name : prev.name,
    primaryGoal: updates.primaryGoal !== undefined ? updates.primaryGoal : prev.primaryGoal,
    dailyStudyHours:
      updates.dailyStudyHours !== undefined ? updates.dailyStudyHours : prev.dailyStudyHours,
    interests: updates.interests !== undefined ? updates.interests : prev.interests,
    academic: updates.academic ? { ...prev.academic, ...updates.academic } : prev.academic,
    personalDetails: updates.personalDetails
      ? { ...(prev.personalDetails ?? {}), ...updates.personalDetails }
      : prev.personalDetails,
  };
}

export function applyPathwaySelectionUpdate(
  prev: CareerDNA,
  updates: Partial<AcademicPathwaySelection>
): CareerDNA {
  const current = resolvePathwaySelection(prev);
  const nextRouteId = updates.routeId ?? current.routeId;
  const route = getIndiaPathway(nextRouteId);
  const validStageIds = new Set(route.stages.map((s) => s.id));

  const nextCurrentStageId =
    updates.currentStageId && validStageIds.has(updates.currentStageId)
      ? updates.currentStageId
      : validStageIds.has(current.currentStageId)
        ? current.currentStageId
        : route.stages[0].id;

  const requestedTargetStageId =
    updates.targetStageId && validStageIds.has(updates.targetStageId)
      ? updates.targetStageId
      : updates.routeId && updates.routeId !== current.routeId
        ? route.defaultTargetStageId
        : validStageIds.has(current.targetStageId)
          ? current.targetStageId
          : route.defaultTargetStageId;

  const currentIdx = route.stages.findIndex((s) => s.id === nextCurrentStageId);
  const targetIdx = route.stages.findIndex((s) => s.id === requestedTargetStageId);

  return {
    ...prev,
    pathway: {
      routeId: route.id,
      currentStageId: nextCurrentStageId,
      targetStageId: targetIdx < currentIdx ? nextCurrentStageId : requestedTargetStageId,
    },
  };
}

export function applyTargetTrackSelection(
  prev: CareerDNA,
  trackId: string,
  updateGoalToo = false
): { next: CareerDNA; trackTitle: string } | null {
  const track = CAREER_TRACKS.find((t) => t.id === trackId);
  if (!track) return null;

  const trackChanged = prev.targetTrackId !== track.id;
  const nextMilestones = trackChanged
    ? [...getMilestonesForTrack(track.id), ...prev.milestones.filter((m) => m.isCustom)]
    : prev.milestones;

  return {
    trackTitle: track.title,
    next: {
      ...prev,
      targetTrackId: track.id,
      primaryGoal: updateGoalToo
        ? `Secure a ${track.title.toLowerCase()} internship`
        : prev.primaryGoal,
      milestones: nextMilestones,
    },
  };
}

export function applySkillUpsert(
  prev: CareerDNA,
  skill: SkillUpsertPayload,
  createId: () => string = () => defaultId('sk')
): { next: CareerDNA; clamped: number; level: SkillItem['level']; trimmedName: string } {
  const clamped = Math.max(5, Math.min(100, Math.round(skill.proficiency)));
  const level = levelFromProficiency(clamped);
  const trimmedName = skill.name.trim();
  const existingIdx = prev.skills.findIndex(
    (s) =>
      (skill.id && s.id === skill.id) || s.name.toLowerCase() === trimmedName.toLowerCase()
  );

  if (existingIdx >= 0) {
    const nextSkills = [...prev.skills];
    nextSkills[existingIdx] = {
      ...nextSkills[existingIdx],
      name: trimmedName,
      category: skill.category,
      proficiency: clamped,
      level,
      notes: skill.notes ?? nextSkills[existingIdx].notes,
    };
    return { next: { ...prev, skills: nextSkills }, clamped, level, trimmedName };
  }

  const created: SkillItem = {
    id: createId(),
    name: trimmedName,
    category: skill.category,
    proficiency: clamped,
    level,
    notes: skill.notes,
  };
  return { next: { ...prev, skills: [...prev.skills, created] }, clamped, level, trimmedName };
}

export function applySkillRemoval(prev: CareerDNA, skillId: string): CareerDNA {
  return {
    ...prev,
    skills: prev.skills.filter((s) => s.id !== skillId),
  };
}

export function applyMilestoneStatusChange(
  prev: CareerDNA,
  milestoneId: string,
  status: MilestoneStatus
): CareerDNA {
  return {
    ...prev,
    milestones: prev.milestones.map((m) => (m.id === milestoneId ? { ...m, status } : m)),
  };
}

export function applyMilestoneAddition(
  prev: CareerDNA,
  milestone: Omit<RoadmapMilestone, 'id' | 'status'>,
  createId: () => string = () => defaultId('ms-custom')
): CareerDNA {
  const created: RoadmapMilestone = {
    ...milestone,
    id: createId(),
    status: 'pending',
    trackId: prev.targetTrackId,
    isCustom: true,
  };
  return {
    ...prev,
    milestones: [...prev.milestones, created],
  };
}

export function applyMilestoneDeletion(prev: CareerDNA, milestoneId: string): CareerDNA {
  return {
    ...prev,
    milestones: prev.milestones.filter((m) => m.id !== milestoneId),
  };
}

export function applyLearningModuleUpdate(
  prev: CareerDNA,
  moduleId: string,
  updates: LearningModuleUpdate
): CareerDNA {
  return {
    ...prev,
    learningModules: prev.learningModules.map((lm) => {
      if (lm.id !== moduleId) return lm;
      const nextStatus = updates.status ?? lm.status;
      const nextHours =
        updates.completedHours !== undefined
          ? Math.max(0, Math.min(lm.estimatedHours, updates.completedHours))
          : nextStatus === 'Completed'
            ? lm.estimatedHours
            : nextStatus === 'Not Started'
              ? 0
              : Math.max(2, lm.completedHours);
      return { ...lm, status: nextStatus, completedHours: nextHours };
    }),
  };
}

export function applyProjectAddition(
  prev: CareerDNA,
  project: Omit<ProjectItem, 'id' | 'updatedAt'>,
  todayDate: string = defaultIsoDate(),
  createId: () => string = () => defaultId('proj')
): CareerDNA {
  const created: ProjectItem = {
    ...project,
    id: createId(),
    updatedAt: todayDate,
  };
  return {
    ...prev,
    projects: [created, ...prev.projects],
  };
}

export function applyProjectUpdate(
  prev: CareerDNA,
  projectId: string,
  updates: Partial<Omit<ProjectItem, 'id'>>,
  todayDate: string = defaultIsoDate()
): CareerDNA {
  return {
    ...prev,
    projects: prev.projects.map((p) =>
      p.id === projectId ? { ...p, ...updates, updatedAt: todayDate } : p
    ),
  };
}

export function applyProjectDeletion(prev: CareerDNA, projectId: string): CareerDNA {
  return {
    ...prev,
    projects: prev.projects.filter((p) => p.id !== projectId),
  };
}

export function applyAchievementAddition(
  prev: CareerDNA,
  achievement: Omit<AchievementItem, 'id'>,
  createId: () => string = () => defaultId('ach')
): CareerDNA {
  const created: AchievementItem = {
    ...achievement,
    id: createId(),
  };
  return {
    ...prev,
    achievements: [created, ...prev.achievements],
  };
}

export function applyAchievementDeletion(prev: CareerDNA, achievementId: string): CareerDNA {
  return {
    ...prev,
    achievements: prev.achievements.filter((a) => a.id !== achievementId),
  };
}

export function applySavedOpportunityToggle(prev: CareerDNA, opportunityId: string): CareerDNA {
  const exists = prev.savedOpportunityIds.includes(opportunityId);
  return {
    ...prev,
    savedOpportunityIds: exists
      ? prev.savedOpportunityIds.filter((id) => id !== opportunityId)
      : [...prev.savedOpportunityIds, opportunityId],
  };
}

export function applyApplicationStatusUpdate(
  prev: CareerDNA,
  opportunityId: string,
  updates: ApplicationStatusUpdate,
  todayDate: string = defaultIsoDate()
): CareerDNA {
  const tracker = { ...(prev.applicationTracker ?? {}) };
  const current = tracker[opportunityId];
  tracker[opportunityId] = {
    status: updates.status,
    deadline: updates.deadline !== undefined ? updates.deadline : current?.deadline,
    notes: updates.notes !== undefined ? updates.notes : current?.notes,
    updatedAt: todayDate,
  };
  const savedIds = prev.savedOpportunityIds.includes(opportunityId)
    ? prev.savedOpportunityIds
    : [...prev.savedOpportunityIds, opportunityId];
  return {
    ...prev,
    savedOpportunityIds: savedIds,
    applicationTracker: tracker,
  };
}

export function applyCustomOpportunityAddition(
  prev: CareerDNA,
  opportunity: Omit<OpportunityItem, 'id' | 'isDemoSample'>,
  todayDate: string = defaultIsoDate(),
  createId: () => string = () => defaultId('user-opp')
): CareerDNA {
  const created: OpportunityItem = {
    ...opportunity,
    id: createId(),
    isDemoSample: false,
  };
  return {
    ...prev,
    customOpportunities: [created, ...(prev.customOpportunities ?? [])],
    savedOpportunityIds: [...prev.savedOpportunityIds, created.id],
    applicationTracker: {
      ...(prev.applicationTracker ?? {}),
      [created.id]: {
        status: 'Saved',
        deadline: created.userDeadline,
        notes: '',
        updatedAt: todayDate,
      },
    },
  };
}

export function applyCustomOpportunityDeletion(prev: CareerDNA, opportunityId: string): CareerDNA {
  const nextTracker = { ...(prev.applicationTracker ?? {}) };
  delete nextTracker[opportunityId];
  return {
    ...prev,
    customOpportunities: (prev.customOpportunities ?? []).filter((o) => o.id !== opportunityId),
    savedOpportunityIds: prev.savedOpportunityIds.filter((id) => id !== opportunityId),
    applicationTracker: nextTracker,
  };
}

export function applyAgentMessagesSave(prev: CareerDNA, messages: AgentMessage[]): CareerDNA {
  return {
    ...prev,
    agentMessages: messages.slice(-40),
  };
}

export function applyQuizAnswers(
  prev: CareerDNA,
  answers: Record<string, string>,
  derivedInterests: string[]
): CareerDNA {
  return {
    ...prev,
    quizAnswers: answers,
    interests: derivedInterests.length > 0 ? derivedInterests : prev.interests,
  };
}

export function applyInterviewCheckToggle(prev: CareerDNA, questionId: string): CareerDNA {
  const current = prev.interviewCheckedIds ?? [];
  const next = current.includes(questionId)
    ? current.filter((id) => id !== questionId)
    : [...current, questionId];
  return { ...prev, interviewCheckedIds: next };
}

export function createDemoPersonaClone(nowIso: string = new Date().toISOString()): CareerDNA {
  return {
    ...ARJUN_DEMO_PERSONA,
    academic: { ...ARJUN_DEMO_PERSONA.academic },
    personalDetails: { ...(ARJUN_DEMO_PERSONA.personalDetails ?? {}) },
    interests: [...ARJUN_DEMO_PERSONA.interests],
    skills: ARJUN_DEMO_PERSONA.skills.map((s) => ({ ...s })),
    projects: ARJUN_DEMO_PERSONA.projects.map((p) => ({
      ...p,
      skillsDemonstrated: [...p.skillsDemonstrated],
    })),
    milestones: getMilestonesForTrack('backend-engineering', true),
    learningModules: DEFAULT_LEARNING_MODULES.map((lm) => ({
      ...lm,
      topics: [...lm.topics],
    })),
    achievements: ARJUN_DEMO_PERSONA.achievements.map((a) => ({ ...a })),
    activities: ARJUN_DEMO_PERSONA.activities.map((act) => ({ ...act })),
    savedOpportunityIds: [...ARJUN_DEMO_PERSONA.savedOpportunityIds],
    customOpportunities: [],
    applicationTracker: { ...(ARJUN_DEMO_PERSONA.applicationTracker ?? {}) },
    agentMessages: [],
    quizAnswers: {},
    interviewCheckedIds: [],
    updatedAt: nowIso,
  };
}
