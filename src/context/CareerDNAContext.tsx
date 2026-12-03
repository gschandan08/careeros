import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ARJUN_DEMO_PERSONA,
  CAREER_TRACKS,
  createBlankCareerDNA,
  DEFAULT_LEARNING_MODULES,
  getMilestonesForTrack,
} from '../data/demoPersona';
import { CareerDNAContext } from '../hooks/useCareerDNA';
import type {
  AchievementItem,
  ActivityLogItem,
  AgentMessage,
  ApplicationStatus,
  AppRoute,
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
import {
  computeCareerReadiness,
  computeOpportunityMatches,
  computeTrackSuitabilities,
  getTargetTrack,
  levelFromProficiency,
} from '../utils/careerCalculations';
import {
  clearCareerDNAStorage,
  loadCareerDNA,
  saveCareerDNA,
  validateImportedCareerDNA,
} from '../utils/storage';

export interface CareerDNAContextValue {
  dna: CareerDNA;
  targetTrack: ReturnType<typeof getTargetTrack>;
  readiness: ReturnType<typeof computeCareerReadiness>;
  trackSuitabilities: ReturnType<typeof computeTrackSuitabilities>;
  opportunityMatches: ReturnType<typeof computeOpportunityMatches>;
  completeOnboarding: (payload: {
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
  }) => void;
  updateBasicProfile: (updates: {
    name?: string;
    primaryGoal?: string;
    dailyStudyHours?: number;
    interests?: string[];
    academic?: Partial<CareerDNA['academic']>;
    personalDetails?: Partial<PersonalDetails>;
  }) => void;
  selectTargetTrack: (trackId: string, updateGoalToo?: boolean) => void;
  upsertSkill: (skill: {
    id?: string;
    name: string;
    category: SkillCategory;
    proficiency: number;
    notes?: string;
  }) => void;
  removeSkill: (skillId: string) => void;
  setMilestoneStatus: (milestoneId: string, status: MilestoneStatus) => void;
  addMilestone: (milestone: Omit<RoadmapMilestone, 'id' | 'status'>) => void;
  deleteMilestone: (milestoneId: string) => void;
  updateLearningModule: (
    moduleId: string,
    updates: { status?: LearningStatus; completedHours?: number }
  ) => void;
  addProject: (project: Omit<ProjectItem, 'id' | 'updatedAt'>) => void;
  updateProject: (projectId: string, updates: Partial<Omit<ProjectItem, 'id'>>) => void;
  deleteProject: (projectId: string) => void;
  addAchievement: (achievement: Omit<AchievementItem, 'id'>) => void;
  deleteAchievement: (achievementId: string) => void;
  toggleSavedOpportunity: (opportunityId: string) => void;
  updateApplicationStatus: (
    opportunityId: string,
    updates: { status: ApplicationStatus; deadline?: string; notes?: string }
  ) => void;
  addCustomOpportunity: (opportunity: Omit<OpportunityItem, 'id' | 'isDemoSample'>) => void;
  deleteCustomOpportunity: (opportunityId: string) => void;
  saveAgentMessages: (messages: AgentMessage[]) => void;
  clearAgentMessages: () => void;
  saveQuizAnswers: (answers: Record<string, string>, derivedInterests: string[]) => void;
  toggleInterviewCheck: (questionId: string) => void;
  importCareerDNA: (raw: unknown) => { ok: boolean; error?: string };
  resetToBlankProfile: () => void;
  loadDemoPersona: () => void;
}

function makeActivity(action: string, module: AppRoute): ActivityLogItem {
  const now = new Date();
  const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    module,
    timestamp: `Today, ${timeLabel}`,
  };
}

export function CareerDNAProvider({ children }: { children: React.ReactNode }) {
  const [dna, setDna] = useState<CareerDNA>(() => loadCareerDNA());

  useEffect(() => {
    saveCareerDNA(dna);
  }, [dna]);

  const mutateDNA = useCallback(
    (updater: (prev: CareerDNA) => CareerDNA, activityAction?: string, module?: AppRoute) => {
      setDna((prev) => {
        const next = updater(prev);
        const activities =
          activityAction && module
            ? [makeActivity(activityAction, module), ...next.activities].slice(0, 20)
            : next.activities;
        return {
          ...next,
          activities,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const completeOnboarding = useCallback(
    (payload: {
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
    }) => {
      mutateDNA(
        (prev) => {
          const wasDemo = prev.isDemoPersona;
          const trackChanged = prev.targetTrackId !== payload.targetTrackId;
          const shouldRegenerateRoadmap =
            wasDemo || trackChanged || prev.milestones.length === 0;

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
            customOpportunities: wasDemo ? [] : prev.customOpportunities ?? [],
            applicationTracker: wasDemo ? {} : prev.applicationTracker ?? {},
            agentMessages: wasDemo ? [] : prev.agentMessages ?? [],
            milestones: nextMilestones,
            learningModules: nextLearningModules,
          };
        },
        `Initialized Career DNA profile for ${payload.name.trim()}`,
        'onboarding'
      );
    },
    [mutateDNA]
  );

  const updateBasicProfile = useCallback(
    (updates: {
      name?: string;
      primaryGoal?: string;
      dailyStudyHours?: number;
      interests?: string[];
      academic?: Partial<CareerDNA['academic']>;
      personalDetails?: Partial<PersonalDetails>;
    }) => {
      mutateDNA(
        (prev) => ({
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
        }),
        'Updated Career DNA personal details',
        'profile'
      );
    },
    [mutateDNA]
  );

  const selectTargetTrack = useCallback(
    (trackId: string, updateGoalToo = false) => {
      const track = CAREER_TRACKS.find((t) => t.id === trackId);
      if (!track) return;
      mutateDNA(
        (prev) => {
          const trackChanged = prev.targetTrackId !== track.id;
          const nextMilestones = trackChanged
            ? [
                ...getMilestonesForTrack(track.id),
                ...prev.milestones.filter((m) => m.isCustom),
              ]
            : prev.milestones;

          return {
            ...prev,
            targetTrackId: track.id,
            primaryGoal: updateGoalToo
              ? `Secure a ${track.title.toLowerCase()} internship`
              : prev.primaryGoal,
            milestones: nextMilestones,
          };
        },
        `Aligned Career DNA target track to ${track.title}`,
        'discover'
      );
    },
    [mutateDNA]
  );

  const upsertSkill = useCallback(
    (skill: {
      id?: string;
      name: string;
      category: SkillCategory;
      proficiency: number;
      notes?: string;
    }) => {
      const clamped = Math.max(5, Math.min(100, Math.round(skill.proficiency)));
      const level = levelFromProficiency(clamped);
      mutateDNA(
        (prev) => {
          const existingIdx = prev.skills.findIndex(
            (s) =>
              (skill.id && s.id === skill.id) ||
              s.name.toLowerCase() === skill.name.trim().toLowerCase()
          );
          if (existingIdx >= 0) {
            const nextSkills = [...prev.skills];
            nextSkills[existingIdx] = {
              ...nextSkills[existingIdx],
              name: skill.name.trim(),
              category: skill.category,
              proficiency: clamped,
              level,
              notes: skill.notes ?? nextSkills[existingIdx].notes,
            };
            return { ...prev, skills: nextSkills };
          }
          const created: SkillItem = {
            id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: skill.name.trim(),
            category: skill.category,
            proficiency: clamped,
            level,
            notes: skill.notes,
          };
          return { ...prev, skills: [...prev.skills, created] };
        },
        `Updated skill: ${skill.name.trim()} (${clamped}% · ${level})`,
        'learn'
      );
    },
    [mutateDNA]
  );

  const removeSkill = useCallback(
    (skillId: string) => {
      const target = dna.skills.find((s) => s.id === skillId);
      mutateDNA(
        (prev) => ({
          ...prev,
          skills: prev.skills.filter((s) => s.id !== skillId),
        }),
        target ? `Removed skill ${target.name} from Career DNA` : undefined,
        'learn'
      );
    },
    [dna.skills, mutateDNA]
  );

  const setMilestoneStatus = useCallback(
    (milestoneId: string, status: MilestoneStatus) => {
      const target = dna.milestones.find((m) => m.id === milestoneId);
      mutateDNA(
        (prev) => ({
          ...prev,
          milestones: prev.milestones.map((m) => (m.id === milestoneId ? { ...m, status } : m)),
        }),
        target ? `Marked milestone "${target.title}" as ${status.replace('_', ' ')}` : undefined,
        'roadmap'
      );
    },
    [dna.milestones, mutateDNA]
  );

  const addMilestone = useCallback(
    (milestone: Omit<RoadmapMilestone, 'id' | 'status'>) => {
      mutateDNA(
        (prev) => {
          const created: RoadmapMilestone = {
            ...milestone,
            id: `ms-custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            status: 'pending',
            trackId: prev.targetTrackId,
            isCustom: true,
          };
          return {
            ...prev,
            milestones: [...prev.milestones, created],
          };
        },
        `Added roadmap milestone: ${milestone.title}`,
        'roadmap'
      );
    },
    [mutateDNA]
  );

  const deleteMilestone = useCallback(
    (milestoneId: string) => {
      const target = dna.milestones.find((m) => m.id === milestoneId);
      mutateDNA(
        (prev) => ({
          ...prev,
          milestones: prev.milestones.filter((m) => m.id !== milestoneId),
        }),
        target ? `Removed milestone "${target.title}"` : undefined,
        'roadmap'
      );
    },
    [dna.milestones, mutateDNA]
  );

  const updateLearningModule = useCallback(
    (moduleId: string, updates: { status?: LearningStatus; completedHours?: number }) => {
      const target = dna.learningModules.find((lm) => lm.id === moduleId);
      mutateDNA(
        (prev) => ({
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
        }),
        target
          ? `Updated learning module "${target.title}" (${updates.status ?? target.status})`
          : undefined,
        'learn'
      );
    },
    [dna.learningModules, mutateDNA]
  );

  const addProject = useCallback(
    (project: Omit<ProjectItem, 'id' | 'updatedAt'>) => {
      const created: ProjectItem = {
        ...project,
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      mutateDNA(
        (prev) => ({
          ...prev,
          projects: [created, ...prev.projects],
        }),
        `Added project "${project.title}" (${project.complexity})`,
        'projects'
      );
    },
    [mutateDNA]
  );

  const updateProject = useCallback(
    (projectId: string, updates: Partial<Omit<ProjectItem, 'id'>>) => {
      mutateDNA(
        (prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? { ...p, ...updates, updatedAt: new Date().toISOString().slice(0, 10) }
              : p
          ),
        }),
        `Updated project "${updates.title ?? 'portfolio entry'}"`,
        'projects'
      );
    },
    [mutateDNA]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      const target = dna.projects.find((p) => p.id === projectId);
      mutateDNA(
        (prev) => ({
          ...prev,
          projects: prev.projects.filter((p) => p.id !== projectId),
        }),
        target ? `Removed project "${target.title}"` : undefined,
        'projects'
      );
    },
    [dna.projects, mutateDNA]
  );

  const addAchievement = useCallback(
    (achievement: Omit<AchievementItem, 'id'>) => {
      const created: AchievementItem = {
        ...achievement,
        id: `ach-${Date.now()}`,
      };
      mutateDNA(
        (prev) => ({
          ...prev,
          achievements: [created, ...prev.achievements],
        }),
        `Logged achievement: ${achievement.title}`,
        'profile'
      );
    },
    [mutateDNA]
  );

  const deleteAchievement = useCallback(
    (achievementId: string) => {
      const target = dna.achievements.find((a) => a.id === achievementId);
      mutateDNA(
        (prev) => ({
          ...prev,
          achievements: prev.achievements.filter((a) => a.id !== achievementId),
        }),
        target ? `Removed achievement "${target.title}"` : undefined,
        'profile'
      );
    },
    [dna.achievements, mutateDNA]
  );

  const toggleSavedOpportunity = useCallback(
    (opportunityId: string) => {
      mutateDNA((prev) => {
        const exists = prev.savedOpportunityIds.includes(opportunityId);
        return {
          ...prev,
          savedOpportunityIds: exists
            ? prev.savedOpportunityIds.filter((id) => id !== opportunityId)
            : [...prev.savedOpportunityIds, opportunityId],
        };
      });
    },
    [mutateDNA]
  );

  const updateApplicationStatus = useCallback(
    (
      opportunityId: string,
      updates: { status: ApplicationStatus; deadline?: string; notes?: string }
    ) => {
      mutateDNA(
        (prev) => {
          const tracker = { ...(prev.applicationTracker ?? {}) };
          const current = tracker[opportunityId];
          tracker[opportunityId] = {
            status: updates.status,
            deadline: updates.deadline !== undefined ? updates.deadline : current?.deadline,
            notes: updates.notes !== undefined ? updates.notes : current?.notes,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
          const savedIds = prev.savedOpportunityIds.includes(opportunityId)
            ? prev.savedOpportunityIds
            : [...prev.savedOpportunityIds, opportunityId];
          return {
            ...prev,
            savedOpportunityIds: savedIds,
            applicationTracker: tracker,
          };
        },
        `Updated opportunity status to ${updates.status}`,
        'opportunities'
      );
    },
    [mutateDNA]
  );

  const addCustomOpportunity = useCallback(
    (opportunity: Omit<OpportunityItem, 'id' | 'isDemoSample'>) => {
      const created: OpportunityItem = {
        ...opportunity,
        id: `user-opp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        isDemoSample: false,
      };
      mutateDNA(
        (prev) => ({
          ...prev,
          customOpportunities: [created, ...(prev.customOpportunities ?? [])],
          savedOpportunityIds: [...prev.savedOpportunityIds, created.id],
          applicationTracker: {
            ...(prev.applicationTracker ?? {}),
            [created.id]: {
              status: 'Saved',
              deadline: created.userDeadline,
              notes: '',
              updatedAt: new Date().toISOString().slice(0, 10),
            },
          },
        }),
        `Added tracked opportunity: ${opportunity.title}`,
        'opportunities'
      );
    },
    [mutateDNA]
  );

  const deleteCustomOpportunity = useCallback(
    (opportunityId: string) => {
      mutateDNA(
        (prev) => {
          const nextTracker = { ...(prev.applicationTracker ?? {}) };
          delete nextTracker[opportunityId];
          return {
            ...prev,
            customOpportunities: (prev.customOpportunities ?? []).filter(
              (o) => o.id !== opportunityId
            ),
            savedOpportunityIds: prev.savedOpportunityIds.filter((id) => id !== opportunityId),
            applicationTracker: nextTracker,
          };
        },
        'Removed tracked opportunity',
        'opportunities'
      );
    },
    [mutateDNA]
  );

  const saveAgentMessages = useCallback((messages: AgentMessage[]) => {
    setDna((prev) => ({
      ...prev,
      agentMessages: messages.slice(-40),
    }));
  }, []);

  const clearAgentMessages = useCallback(() => {
    setDna((prev) => ({
      ...prev,
      agentMessages: [],
    }));
  }, []);

  const saveQuizAnswers = useCallback(
    (answers: Record<string, string>, derivedInterests: string[]) => {
      mutateDNA(
        (prev) => ({
          ...prev,
          quizAnswers: answers,
          interests: derivedInterests.length > 0 ? derivedInterests : prev.interests,
        }),
        'Completed Career Clarity Quiz and updated interests',
        'discover'
      );
    },
    [mutateDNA]
  );

  const toggleInterviewCheck = useCallback((questionId: string) => {
    setDna((prev) => {
      const current = prev.interviewCheckedIds ?? [];
      const next = current.includes(questionId)
        ? current.filter((id) => id !== questionId)
        : [...current, questionId];
      return { ...prev, interviewCheckedIds: next };
    });
  }, []);

  const importCareerDNA = useCallback((raw: unknown): { ok: boolean; error?: string } => {
    const validated = validateImportedCareerDNA(raw);
    if (!validated.ok) return { ok: false, error: validated.error };
    setDna({
      ...validated.data,
      activities: [
        makeActivity('Imported Career DNA backup from JSON', 'profile'),
        ...validated.data.activities,
      ].slice(0, 20),
      updatedAt: new Date().toISOString(),
    });
    return { ok: true };
  }, []);

  const resetToBlankProfile = useCallback(() => {
    clearCareerDNAStorage();
    setDna(createBlankCareerDNA());
  }, []);

  const loadDemoPersona = useCallback(() => {
    setDna({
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
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const readiness = useMemo(() => computeCareerReadiness(dna), [dna]);
  const targetTrack = useMemo(() => getTargetTrack(dna), [dna]);
  const trackSuitabilities = useMemo(() => computeTrackSuitabilities(dna), [dna]);
  const opportunityMatches = useMemo(() => computeOpportunityMatches(dna), [dna]);

  const value = useMemo<CareerDNAContextValue>(
    () => ({
      dna,
      targetTrack,
      readiness,
      trackSuitabilities,
      opportunityMatches,
      completeOnboarding,
      updateBasicProfile,
      selectTargetTrack,
      upsertSkill,
      removeSkill,
      setMilestoneStatus,
      addMilestone,
      deleteMilestone,
      updateLearningModule,
      addProject,
      updateProject,
      deleteProject,
      addAchievement,
      deleteAchievement,
      toggleSavedOpportunity,
      updateApplicationStatus,
      addCustomOpportunity,
      deleteCustomOpportunity,
      saveAgentMessages,
      clearAgentMessages,
      saveQuizAnswers,
      toggleInterviewCheck,
      importCareerDNA,
      resetToBlankProfile,
      loadDemoPersona,
    }),
    [
      dna,
      targetTrack,
      readiness,
      trackSuitabilities,
      opportunityMatches,
      completeOnboarding,
      updateBasicProfile,
      selectTargetTrack,
      upsertSkill,
      removeSkill,
      setMilestoneStatus,
      addMilestone,
      deleteMilestone,
      updateLearningModule,
      addProject,
      updateProject,
      deleteProject,
      addAchievement,
      deleteAchievement,
      toggleSavedOpportunity,
      updateApplicationStatus,
      addCustomOpportunity,
      deleteCustomOpportunity,
      saveAgentMessages,
      clearAgentMessages,
      saveQuizAnswers,
      toggleInterviewCheck,
      importCareerDNA,
      resetToBlankProfile,
      loadDemoPersona,
    ]
  );

  return <CareerDNAContext.Provider value={value}>{children}</CareerDNAContext.Provider>;
}
