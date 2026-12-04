import type { GuidanceProfile } from '../guidance/types';
import { changeEducationRoute, changeGuidance } from '../guidance/progress';
import React, { useCallback, useEffect, useRef, useMemo, useState } from 'react';
import { createBlankCareerDNA } from '../data/demoPersona';
import { CareerDNAContext } from '../hooks/useCareerDNA';
import type {
  AcademicPathwaySelection,
  AchievementItem,
  ActivityLogItem,
  AgentMessage,
  AppRoute,
  CareerDNA,
  MilestoneStatus,
  OpportunityItem,
  ProjectItem,
  RoadmapMilestone,
} from '../types/career';
import {
  computeCareerReadiness,
  computeOpportunityMatches,
  computeTrackSuitabilities,
  getTargetTrack,
} from '../utils/careerCalculations';
import {
  applyAchievementAddition,
  applyAchievementDeletion,
  applyAgentMessagesSave,
  applyApplicationStatusUpdate,
  applyBasicProfileUpdate,
  applyCustomOpportunityAddition,
  applyCustomOpportunityDeletion,
  applyInterviewCheckToggle,
  applyLearningModuleUpdate,
  applyMilestoneAddition,
  applyMilestoneDeletion,
  applyMilestoneStatusChange,
  applyOnboardingTransition,
  applyPathwaySelectionUpdate,
  applyProjectAddition,
  applyProjectDeletion,
  applyProjectUpdate,
  applyQuizAnswers,
  applySavedOpportunityToggle,
  applySkillRemoval,
  applySkillUpsert,
  applyTargetTrackSelection,
  createDemoPersonaClone,
  type ApplicationStatusUpdate,
  type BasicProfileUpdate,
  type LearningModuleUpdate,
  type OnboardingPayload,
  type SkillUpsertPayload,
} from '../utils/careerDnaTransitions';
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
  completeOnboarding: (payload: OnboardingPayload) => void;
  updateBasicProfile: (updates: BasicProfileUpdate) => void;
  updatePathwaySelection: (updates: Partial<AcademicPathwaySelection>) => void;
  updateGuidance: (profile: GuidanceProfile) => void;
  setEducationRoute: (routeId: string) => void;
  selectTargetTrack: (trackId: string, updateGoalToo?: boolean) => void;
  upsertSkill: (skill: SkillUpsertPayload) => void;
  removeSkill: (skillId: string) => void;
  setMilestoneStatus: (milestoneId: string, status: MilestoneStatus) => void;
  addMilestone: (milestone: Omit<RoadmapMilestone, 'id' | 'status'>) => void;
  deleteMilestone: (milestoneId: string) => void;
  updateLearningModule: (moduleId: string, updates: LearningModuleUpdate) => void;
  addProject: (project: Omit<ProjectItem, 'id' | 'updatedAt'>) => void;
  updateProject: (projectId: string, updates: Partial<Omit<ProjectItem, 'id'>>) => void;
  deleteProject: (projectId: string) => void;
  addAchievement: (achievement: Omit<AchievementItem, 'id'>) => void;
  deleteAchievement: (achievementId: string) => void;
  toggleSavedOpportunity: (opportunityId: string) => void;
  updateApplicationStatus: (opportunityId: string, updates: ApplicationStatusUpdate) => void;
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

  // A read-only visit must not overwrite an existing backup with sanitized or fallback data.
  const lastPersisted = useRef(dna);
  useEffect(() => {
    if (lastPersisted.current === dna) return;
    if (saveCareerDNA(dna)) lastPersisted.current = dna;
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
    (payload: OnboardingPayload) => {
      mutateDNA(
        (prev) => applyOnboardingTransition(prev, payload),
        `Initialized Career DNA profile for ${payload.name.trim()}`,
        'onboarding'
      );
    },
    [mutateDNA]
  );

  const updateBasicProfile = useCallback(
    (updates: BasicProfileUpdate) => {
      mutateDNA(
        (prev) => applyBasicProfileUpdate(prev, updates),
        'Updated Career DNA personal details',
        'profile'
      );
    },
    [mutateDNA]
  );

  const updatePathwaySelection = useCallback(
    (updates: Partial<AcademicPathwaySelection>) => {
      mutateDNA(
        (prev) => applyPathwaySelectionUpdate(prev, updates),
        'Updated India Post-10th academic pathway',
        'roadmap'
      );
    },
    [mutateDNA]
  );

  const updateGuidance = useCallback((profile: GuidanceProfile) => {
    mutateDNA(prev => changeGuidance(prev, profile), 'Updated career exploration profile', 'discover');
  }, [mutateDNA]);
  const setEducationRoute = useCallback((routeId: string) => {
    mutateDNA(prev => changeEducationRoute(prev, routeId), 'Selected an education route', 'roadmap');
  }, [mutateDNA]);

  const selectTargetTrack = useCallback((trackId: string, updateGoalToo = false) => {
    setDna((prev) => {
      const outcome = applyTargetTrackSelection(prev, trackId, updateGoalToo);
      if (!outcome) return prev;
      return {
        ...outcome.next,
        activities: [
          makeActivity(`Aligned Career DNA target track to ${outcome.trackTitle}`, 'discover'),
          ...outcome.next.activities,
        ].slice(0, 20),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const upsertSkill = useCallback((skill: SkillUpsertPayload) => {
    setDna((prev) => {
      const { next, clamped, level, trimmedName } = applySkillUpsert(prev, skill);
      return {
        ...next,
        activities: [
          makeActivity(`Updated skill: ${trimmedName} (${clamped}% · ${level})`, 'learn'),
          ...next.activities,
        ].slice(0, 20),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const removeSkill = useCallback(
    (skillId: string) => {
      setDna((prev) => {
        const target = prev.skills.find((s) => s.id === skillId);
        const next = applySkillRemoval(prev, skillId);
        return {
          ...next,
          activities: target
            ? [
                makeActivity(`Removed skill ${target.name} from Career DNA`, 'learn'),
                ...next.activities,
              ].slice(0, 20)
            : next.activities,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const setMilestoneStatus = useCallback((milestoneId: string, status: MilestoneStatus) => {
    setDna((prev) => {
      const target = prev.milestones.find((m) => m.id === milestoneId);
      const next = applyMilestoneStatusChange(prev, milestoneId, status);
      return {
        ...next,
        activities: target
          ? [
              makeActivity(
                `Marked milestone "${target.title}" as ${status.replace('_', ' ')}`,
                'roadmap'
              ),
              ...next.activities,
            ].slice(0, 20)
          : next.activities,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const addMilestone = useCallback(
    (milestone: Omit<RoadmapMilestone, 'id' | 'status'>) => {
      mutateDNA(
        (prev) => applyMilestoneAddition(prev, milestone),
        `Added roadmap milestone: ${milestone.title}`,
        'roadmap'
      );
    },
    [mutateDNA]
  );

  const deleteMilestone = useCallback((milestoneId: string) => {
    setDna((prev) => {
      const target = prev.milestones.find((m) => m.id === milestoneId);
      const next = applyMilestoneDeletion(prev, milestoneId);
      return {
        ...next,
        activities: target
          ? [makeActivity(`Removed milestone "${target.title}"`, 'roadmap'), ...next.activities].slice(
              0,
              20
            )
          : next.activities,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const updateLearningModule = useCallback(
    (moduleId: string, updates: LearningModuleUpdate) => {
      setDna((prev) => {
        const target = prev.learningModules.find((lm) => lm.id === moduleId);
        const next = applyLearningModuleUpdate(prev, moduleId, updates);
        return {
          ...next,
          activities: target
            ? [
                makeActivity(
                  `Updated learning module "${target.title}" (${updates.status ?? target.status})`,
                  'learn'
                ),
                ...next.activities,
              ].slice(0, 20)
            : next.activities,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const addProject = useCallback(
    (project: Omit<ProjectItem, 'id' | 'updatedAt'>) => {
      mutateDNA(
        (prev) => applyProjectAddition(prev, project),
        `Added project "${project.title}" (${project.complexity})`,
        'projects'
      );
    },
    [mutateDNA]
  );

  const updateProject = useCallback(
    (projectId: string, updates: Partial<Omit<ProjectItem, 'id'>>) => {
      mutateDNA(
        (prev) => applyProjectUpdate(prev, projectId, updates),
        `Updated project "${updates.title ?? 'portfolio entry'}"`,
        'projects'
      );
    },
    [mutateDNA]
  );

  const deleteProject = useCallback((projectId: string) => {
    setDna((prev) => {
      const target = prev.projects.find((p) => p.id === projectId);
      const next = applyProjectDeletion(prev, projectId);
      return {
        ...next,
        activities: target
          ? [makeActivity(`Removed project "${target.title}"`, 'projects'), ...next.activities].slice(
              0,
              20
            )
          : next.activities,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const addAchievement = useCallback(
    (achievement: Omit<AchievementItem, 'id'>) => {
      mutateDNA(
        (prev) => applyAchievementAddition(prev, achievement),
        `Logged achievement: ${achievement.title}`,
        'profile'
      );
    },
    [mutateDNA]
  );

  const deleteAchievement = useCallback((achievementId: string) => {
    setDna((prev) => {
      const target = prev.achievements.find((a) => a.id === achievementId);
      const next = applyAchievementDeletion(prev, achievementId);
      return {
        ...next,
        activities: target
          ? [
              makeActivity(`Removed achievement "${target.title}"`, 'profile'),
              ...next.activities,
            ].slice(0, 20)
          : next.activities,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const toggleSavedOpportunity = useCallback(
    (opportunityId: string) => {
      mutateDNA((prev) => applySavedOpportunityToggle(prev, opportunityId));
    },
    [mutateDNA]
  );

  const updateApplicationStatus = useCallback(
    (opportunityId: string, updates: ApplicationStatusUpdate) => {
      mutateDNA(
        (prev) => applyApplicationStatusUpdate(prev, opportunityId, updates),
        `Updated opportunity status to ${updates.status}`,
        'opportunities'
      );
    },
    [mutateDNA]
  );

  const addCustomOpportunity = useCallback(
    (opportunity: Omit<OpportunityItem, 'id' | 'isDemoSample'>) => {
      mutateDNA(
        (prev) => applyCustomOpportunityAddition(prev, opportunity),
        `Added tracked opportunity: ${opportunity.title}`,
        'opportunities'
      );
    },
    [mutateDNA]
  );

  const deleteCustomOpportunity = useCallback(
    (opportunityId: string) => {
      mutateDNA(
        (prev) => applyCustomOpportunityDeletion(prev, opportunityId),
        'Removed tracked opportunity',
        'opportunities'
      );
    },
    [mutateDNA]
  );

  const saveAgentMessages = useCallback((messages: AgentMessage[]) => {
    setDna((prev) => applyAgentMessagesSave(prev, messages));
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
        (prev) => applyQuizAnswers(prev, answers, derivedInterests),
        'Completed Career Clarity Quiz and updated interests',
        'discover'
      );
    },
    [mutateDNA]
  );

  const toggleInterviewCheck = useCallback((questionId: string) => {
    setDna((prev) => applyInterviewCheckToggle(prev, questionId));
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
    setDna(createDemoPersonaClone());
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
      updatePathwaySelection,
      updateGuidance,
      setEducationRoute,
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
      updatePathwaySelection,
      updateGuidance,
      setEducationRoute,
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
