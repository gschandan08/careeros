import { describe, expect, it } from 'vitest';
import { ARJUN_DEMO_PERSONA, createBlankCareerDNA } from '../data/demoPersona';
import {
  applyApplicationStatusUpdate,
  applyBasicProfileUpdate,
  applyCustomOpportunityAddition,
  applyCustomOpportunityDeletion,
  applyInterviewCheckToggle,
  applyLearningModuleUpdate,
  applyMilestoneAddition,
  applyOnboardingTransition,
  applyProjectAddition,
  applyProjectDeletion,
  applyProjectUpdate,
  applySkillUpsert,
  applyTargetTrackSelection,
  createDemoPersonaClone,
} from './careerDnaTransitions';
import { validateImportedCareerDNA } from './storage';

describe('Career DNA domain transitions', () => {
  it('replaces demo persona artifacts cleanly during onboarding without mutating the source persona', () => {
    const demo = createDemoPersonaClone('2026-12-04T00:00:00.000Z');
    const next = applyOnboardingTransition(demo, {
      name: '  Meera Nair  ',
      degree: 'B.Tech',
      branch: 'ECE',
      year: 'Third year',
      cgpa: 8.3,
      institution: '  NIT Calicut ',
      personalDetails: { location: 'Kochi, India' },
      interests: ['AI & ML'],
      primaryGoal: '  Land an applied ML internship  ',
      targetTrackId: 'ai-ml-systems',
      dailyStudyHours: 3,
      skills: [{ id: 'sk-1', name: 'Python', category: 'Languages', proficiency: 60, level: 'Intermediate' }],
    });

    expect(next.isDemoPersona).toBe(false);
    expect(next.onboardingCompleted).toBe(true);
    expect(next.name).toBe('Meera Nair');
    expect(next.academic.institution).toBe('NIT Calicut');
    expect(next.primaryGoal).toBe('Land an applied ML internship');
    expect(next.projects).toEqual([]);
    expect(next.achievements).toEqual([]);
    expect(next.savedOpportunityIds).toEqual([]);
    expect(next.applicationTracker).toEqual({});
    expect(next.learningModules.every((lm) => lm.completedHours === 0 && lm.status === 'Not Started')).toBe(
      true
    );
    expect(next.milestones.every((m) => m.trackId === 'ai-ml-systems')).toBe(true);
    expect(ARJUN_DEMO_PERSONA.name).toBe('Arjun Sharma');
  });

  it('preserves custom milestones when switching target tracks and ignores unknown tracks', () => {
    const base = applyMilestoneAddition(
      createBlankCareerDNA(),
      {
        phase: 'Projects & Proof',
        title: 'Build custom observability demo',
        description: 'Ship Prometheus metrics endpoint',
        targetWeek: 'Week 6',
        estimatedHours: 14,
        linkedSkills: ['Docker & Containers'],
      },
      () => 'ms-custom-1'
    );

    expect(applyTargetTrackSelection(base, 'unknown-track-id')).toBeNull();

    const switched = applyTargetTrackSelection(base, 'cloud-devops', true);
    expect(switched).not.toBeNull();
    expect(switched?.next.targetTrackId).toBe('cloud-devops');
    expect(switched?.next.primaryGoal).toContain('cloud & platform engineering');
    expect(switched?.next.milestones.some((m) => m.id === 'ms-custom-1')).toBe(true);
    expect(switched?.next.milestones.some((m) => m.trackId === 'cloud-devops')).toBe(true);
  });

  it('clamps skill proficiency, updates case-insensitively, and computes derived skill levels', () => {
    const base = createBlankCareerDNA();
    const added = applySkillUpsert(
      base,
      { name: '  Python  ', category: 'Languages', proficiency: 140 },
      () => 'sk-py'
    );
    expect(added.clamped).toBe(100);
    expect(added.level).toBe('Advanced');
    expect(added.next.skills).toHaveLength(1);

    const updated = applySkillUpsert(added.next, {
      name: 'python',
      category: 'Languages',
      proficiency: 2,
      notes: 'Refreshing basics',
    });
    expect(updated.clamped).toBe(5);
    expect(updated.level).toBe('Beginner');
    expect(updated.next.skills).toHaveLength(1);
    expect(updated.next.skills[0]).toMatchObject({
      id: 'sk-py',
      proficiency: 5,
      notes: 'Refreshing basics',
    });
  });

  it('synchronizes learning module hours with status transitions and bounds completedHours', () => {
    const base = createBlankCareerDNA();
    const targetId = base.learningModules[0].id;
    const est = base.learningModules[0].estimatedHours;

    const completed = applyLearningModuleUpdate(base, targetId, { status: 'Completed' });
    expect(completed.learningModules[0].completedHours).toBe(est);

    const overflow = applyLearningModuleUpdate(base, targetId, { completedHours: est + 50 });
    expect(overflow.learningModules[0].completedHours).toBe(est);

    const reset = applyLearningModuleUpdate(completed, targetId, { status: 'Not Started' });
    expect(reset.learningModules[0].completedHours).toBe(0);
  });

  it('tracks projects, custom opportunities, application statuses, and interview checks cleanly', () => {
    const base = createBlankCareerDNA();
    const withProject = applyProjectAddition(
      base,
      {
        title: 'Task Queue API',
        description: 'Async job runner',
        skillsDemonstrated: ['Python', 'SQL & Databases'],
        status: 'In Progress',
        complexity: 'Intermediate',
        evidenceSummary: 'Unit tests pass',
      },
      '2026-12-04',
      () => 'proj-1'
    );
    const updatedProject = applyProjectUpdate(
      withProject,
      'proj-1',
      { status: 'Completed' },
      '2026-12-05'
    );
    expect(updatedProject.projects[0].status).toBe('Completed');
    expect(updatedProject.projects[0].updatedAt).toBe('2026-12-05');
    expect(applyProjectDeletion(updatedProject, 'proj-1').projects).toHaveLength(0);

    const withOpp = applyCustomOpportunityAddition(
      base,
      {
        title: 'Backend Intern',
        organization: 'Acme India',
        category: 'Internship',
        targetYears: ['Third year'],
        relevantSkills: ['Python'],
        relevantTracks: ['backend-engineering'],
        cycleNote: 'Summer',
        mode: 'Hybrid',
        summary: 'API team',
        userDeadline: '2027-02-15',
      },
      '2026-12-04',
      () => 'user-opp-1'
    );
    expect(withOpp.savedOpportunityIds).toContain('user-opp-1');
    expect(withOpp.applicationTracker?.['user-opp-1']).toMatchObject({
      status: 'Saved',
      deadline: '2027-02-15',
    });

    const applied = applyApplicationStatusUpdate(
      withOpp,
      'user-opp-1',
      { status: 'Applied', notes: 'Submitted resume' },
      '2026-12-06'
    );
    expect(applied.applicationTracker?.['user-opp-1']).toMatchObject({
      status: 'Applied',
      deadline: '2027-02-15',
      notes: 'Submitted resume',
      updatedAt: '2026-12-06',
    });

    const deleted = applyCustomOpportunityDeletion(applied, 'user-opp-1');
    expect(deleted.customOpportunities).toEqual([]);
    expect(deleted.savedOpportunityIds).not.toContain('user-opp-1');
    expect(deleted.applicationTracker?.['user-opp-1']).toBeUndefined();

    const checked = applyInterviewCheckToggle(
      applyBasicProfileUpdate(base, { personalDetails: { location: 'Pune, India' } }),
      'iq-1'
    );
    expect(checked.personalDetails?.location).toBe('Pune, India');
    expect(checked.interviewCheckedIds).toEqual(['iq-1']);
    expect(applyInterviewCheckToggle(checked, 'iq-1').interviewCheckedIds).toEqual([]);
  });
});

describe('Career DNA backup import validation', () => {
  it('does not leak demo persona fields into sparse user backups', () => {
    const result = validateImportedCareerDNA({
      name: 'Riya Verma',
      skills: [{ name: 'Python', proficiency: 65, category: 'Languages' }],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.isDemoPersona).toBe(false);
    expect(result.data.name).toBe('Riya Verma');
    expect(result.data.academic.cgpa).toBe(0);
    expect(result.data.academic.branch).toBe('');
    expect(result.data.academic.year).toBe('');
    expect(result.data.interests).toEqual([]);
    expect(result.data.primaryGoal).toBe('');
    expect(result.data.learningModules.every((lm) => lm.completedHours === 0)).toBe(true);
  });

  it('rejects blank names, unsupported versions, and invalid track IDs', () => {
    expect(validateImportedCareerDNA({ name: '   ', skills: [] }).ok).toBe(false);
    expect(validateImportedCareerDNA({ name: 'Riya', skills: [], version: 2 }).ok).toBe(false);
    expect(
      validateImportedCareerDNA({ name: 'Riya', skills: [], targetTrackId: 'nonexistent' }).ok
    ).toBe(false);
  });
});
