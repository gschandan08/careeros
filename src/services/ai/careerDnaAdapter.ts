import type { CareerDNA } from '../../types/career';
import { CAREER_TRACKS } from '../../data/demoPersona';
import type { CareerDnaV1 } from './types';
import { validateCareerDnaV1 } from './validation';

function textOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function parseStudyYear(value: string): number | null {
  const normalized = value.trim().toLowerCase();
  if (/^[1-8]$/.test(normalized)) return Number(normalized);
  if (/\b(first|1st|year\s*1)\b/.test(normalized)) return 1;
  if (/\b(second|2nd|year\s*2)\b/.test(normalized)) return 2;
  if (/\b(third|3rd|year\s*3)\b/.test(normalized)) return 3;
  if (/\b(fourth|4th|final|year\s*4)\b/.test(normalized)) return 4;
  return null;
}

function toDateTime(value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}

export function adaptCareerDNA(dna: CareerDNA): CareerDnaV1 {
  const missing = new Set<string>();
  if (!textOrNull(dna.academic.degree)) missing.add('academics.degree');
  if (!textOrNull(dna.academic.branch)) missing.add('academics.branch');
  if (!textOrNull(dna.academic.institution)) missing.add('academics.institution');
  const year = parseStudyYear(dna.academic.year);
  if (year === null) missing.add('academics.year_of_study');
  if (!Number.isFinite(dna.academic.cgpa) || dna.academic.cgpa < 0 || dna.academic.cgpa > 10) {
    missing.add('academics.cgpa');
  }
  if (!Number.isFinite(dna.dailyStudyHours) || dna.dailyStudyHours < 0) {
    missing.add('constraints.daily_study_hours');
  }
  if (!dna.targetTrackId || !CAREER_TRACKS.some((track) => track.id === dna.targetTrackId)) {
    missing.add('career_intent.target_track_id');
  }
  if (!textOrNull(dna.primaryGoal)) missing.add('career_intent.primary_goal');
  if (dna.interests.length === 0) missing.add('career_intent.interests');
  missing.add('academics.location');
  missing.add('constraints.weekly_hours_override');
  missing.add('constraints.target_date');
  missing.add('constraints.mode_preferences');
  missing.add('constraints.location_preferences');
  missing.add('skills.assessment_provenance');

  const projectRefsFor = (skillName: string) =>
    dna.projects
      .filter((project) =>
        project.skillsDemonstrated.some((name) => name.trim().toLowerCase() === skillName.trim().toLowerCase())
      )
      .map((project) => project.id);

  const snapshot: CareerDnaV1 = {
    schema_version: 'careerdna.v1',
    profile: {
      display_name: null,
      is_demo_persona: dna.isDemoPersona,
    },
    academics: {
      degree: textOrNull(dna.academic.degree),
      branch: textOrNull(dna.academic.branch),
      year_of_study: year,
      cgpa:
        Number.isFinite(dna.academic.cgpa) && dna.academic.cgpa >= 0 && dna.academic.cgpa <= 10
          ? dna.academic.cgpa
          : null,
      institution: textOrNull(dna.academic.institution),
      location: null,
    },
    career_intent: {
      primary_goal: textOrNull(dna.primaryGoal),
      target_track_id: CAREER_TRACKS.some((track) => track.id === dna.targetTrackId)
        ? dna.targetTrackId
        : null,
      interests: dna.interests.filter((interest) => typeof interest === 'string' && interest.trim().length > 0),
    },
    constraints: {
      daily_study_hours:
        Number.isFinite(dna.dailyStudyHours) && dna.dailyStudyHours >= 0
          ? dna.dailyStudyHours
          : null,
      weekly_hours_override: null,
      target_date: null,
      mode_preferences: [],
      location_preferences: [],
    },
    skills: dna.skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      category: skill.category || null,
      proficiency:
        Number.isInteger(skill.proficiency) && skill.proficiency >= 0 && skill.proficiency <= 100
          ? skill.proficiency
          : null,
      self_reported_level: skill.level,
      evidence_basis: 'self_reported',
      evidence_refs: projectRefsFor(skill.name),
      updated_at: null,
    })),
    projects: dna.projects.map((project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      status: project.status,
      complexity: project.complexity,
      skills_demonstrated: [...project.skillsDemonstrated],
      evidence_summary: project.evidenceSummary,
      updated_at: toDateTime(project.updatedAt),
    })),
    achievements: dna.achievements.map((achievement) => ({
      title: achievement.title,
      category: achievement.category,
      date_label: achievement.dateLabel,
      description: achievement.description,
    })),
    progress: {
      completed_milestone_titles: dna.milestones
        .filter((milestone) => milestone.status === 'completed')
        .map((milestone) => milestone.title),
      active_milestone_titles: dna.milestones
        .filter((milestone) => milestone.status === 'in_progress')
        .map((milestone) => milestone.title),
      completed_learning_hours: dna.learningModules.reduce((sum, module) => sum + module.completedHours, 0),
    },
    source_missing_fields: [...missing],
    as_of: toDateTime(dna.updatedAt) ?? new Date().toISOString(),
  };

  const errors = validateCareerDnaV1(snapshot);
  if (errors.length > 0) {
    throw new Error(`Career DNA adapter produced invalid data: ${errors.join('; ')}`);
  }
  return snapshot;
}

export function parseYearOfStudy(value: string): number | null {
  return parseStudyYear(value);
}
