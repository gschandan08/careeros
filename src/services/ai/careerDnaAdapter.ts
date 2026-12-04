import type { CareerDNA } from '../../types/career';
import { CAREER_TRACKS } from '../../data/demoPersona';
import { findCareer } from '../../guidance/catalog';
import { getGuidance } from '../../guidance/engine';
import { selectedEducationRoute, usesGuidance } from './guidanceContext';
import type { CareerDnaV1 } from './types';
import { validateCareerDnaV1 } from './validation';

function textOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function isoDateOrNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) && Number.isFinite(Date.parse(`${trimmed}T00:00:00Z`))
    ? trimmed
    : null;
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
  const location = textOrNull(dna.personalDetails?.location);
  const targetDate = isoDateOrNull(dna.personalDetails?.targetDate);
  const modePref = dna.personalDetails?.modePreference;
  const modePreferences: CareerDnaV1['constraints']['mode_preferences'] = modePref ? [modePref] : [];

  if (!textOrNull(dna.academic.degree)) missing.add('academics.degree');
  if (!textOrNull(dna.academic.branch)) missing.add('academics.branch');
  if (!textOrNull(dna.academic.institution)) missing.add('academics.institution');
  if (!location) missing.add('academics.location');

  const year = parseStudyYear(dna.academic.year);
  if (year === null) missing.add('academics.year_of_study');
  if (!Number.isFinite(dna.academic.cgpa) || dna.academic.cgpa <= 0 || dna.academic.cgpa > 10) {
    missing.add('academics.cgpa');
  }
  if (!Number.isFinite(dna.dailyStudyHours) || dna.dailyStudyHours < 0) {
    missing.add('constraints.daily_study_hours');
  }
  const knownTarget = dna.targetTrackId === 'exploring' || Boolean(findCareer(dna.targetTrackId)) || CAREER_TRACKS.some((track) => track.id === dna.targetTrackId);
  if (!knownTarget) {
    missing.add('career_intent.target_track_id');
  }
  if (!textOrNull(dna.primaryGoal)) missing.add('career_intent.primary_goal');
  if (dna.interests.length === 0) missing.add('career_intent.interests');

  missing.add('constraints.weekly_hours_override');
  if (!targetDate) missing.add('constraints.target_date');
  if (modePreferences.length === 0) missing.add('constraints.mode_preferences');
  if (!location) missing.add('constraints.location_preferences');
  missing.add('skills.assessment_provenance');

  const projectRefsFor = (skillName: string) =>
    dna.projects
      .filter((project) =>
        project.skillsDemonstrated.some((name) => name.trim().toLowerCase() === skillName.trim().toLowerCase())
      )
      .map((project) => project.id);

  // Data minimization: display_name, email, phone, and social URLs are intentionally omitted.
  const guidance = usesGuidance(dna) ? getGuidance(dna) : undefined;
  const snapshot: CareerDnaV1 = {
    schema_version: 'careerdna.v1',
    ...(guidance ? { guidance: {
      stage: guidance.stage, stream: guidance.stream, subjects: guidance.subjects.slice(0, 20), strengths: guidance.strengths.slice(0, 20), interests: guidance.interests.slice(0, 20),
      budget: guidance.budget, ...(guidance.maxYears === undefined ? {} : { maxYears: guidance.maxYears }),
    } } : {}),
    profile: {
      display_name: null,
      is_demo_persona: dna.isDemoPersona,
    },
    academics: {
      degree: textOrNull(dna.academic.degree),
      branch: textOrNull(dna.academic.branch),
      year_of_study: year,
      cgpa:
        Number.isFinite(dna.academic.cgpa) && dna.academic.cgpa > 0 && dna.academic.cgpa <= 10
          ? dna.academic.cgpa
          : null,
      institution: textOrNull(dna.academic.institution),
      location,
    },
    career_intent: {
      primary_goal: textOrNull(dna.primaryGoal),
      target_track_id: knownTarget
        ? dna.targetTrackId
        : null,
      ...(guidance ? { education_route_id: selectedEducationRoute(dna)?.id ?? null } : {}),
      interests: dna.interests.filter((interest) => typeof interest === 'string' && interest.trim().length > 0),
    },
    constraints: {
      daily_study_hours:
        Number.isFinite(dna.dailyStudyHours) && dna.dailyStudyHours >= 0 && dna.dailyStudyHours <= 16
          ? dna.dailyStudyHours
          : null,
      weekly_hours_override: null,
      target_date: targetDate,
      mode_preferences: modePreferences,
      location_preferences: location ? [location] : [],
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
