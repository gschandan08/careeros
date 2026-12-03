import { CAREER_TRACKS, DEFAULT_LEARNING_MODULES } from '../../data/demoPersona';
import type { CareerDNA, CareerTrack } from '../../types/career';
import { adaptCareerDNA } from './careerDnaAdapter';
import type { CareerDnaV1 } from './types';

export const ENGINE_IDS = {
  discovery: 'career_discovery.v1',
  skillGap: 'skill_gap.v1',
  roadmap: 'roadmap_architect.v1',
} as const;

export const ALLOWED_TRACK_IDS = CAREER_TRACKS.map((track) => track.id);

function toTrackJson(track: CareerTrack) {
  return {
    id: track.id,
    title: track.title,
    description: track.description,
    required_skills: track.requiredSkills.map((skill) => ({
      name: skill.name,
      target_proficiency: skill.targetProficiency,
      weight: skill.weight,
    })),
    ideal_for_interests: [...track.idealForInterests],
    core_outcomes: [...track.coreOutcomes],
  };
}

export function evidenceReferenceIds(dna: CareerDnaV1): string[] {
  return [
    ...dna.skills.map((skill) => `skills[${skill.id}]`),
    ...dna.projects.map((project) => `projects[${project.id}]`),
  ];
}

export function discoveryEvidencePaths(dna: CareerDnaV1): string[] {
  return [
    ...(dna.career_intent.primary_goal ? ['career_intent.primary_goal'] : []),
    ...(dna.career_intent.target_track_id ? ['career_intent.target_track_id'] : []),
    ...(dna.career_intent.interests.length > 0 ? ['career_intent.interests'] : []),
    ...dna.skills.map((skill) => `skills[${skill.id}]`),
    ...dna.projects.map((project) => `projects[${project.id}]`),
    ...(dna.academics.degree ? ['academics.degree'] : []),
    ...(dna.academics.branch ? ['academics.branch'] : []),
    ...(dna.academics.year_of_study !== null ? ['academics.year_of_study'] : []),
  ];
}

export function buildDiscoveryInput(dna: CareerDNA, snapshot = adaptCareerDNA(dna)) {
  return {
    engine: ENGINE_IDS.discovery,
    career_dna: snapshot,
    candidate_tracks: CAREER_TRACKS.map(toTrackJson),
    discovery_preferences: {
      max_recommendations: 3,
      student_question: null,
    },
  };
}

export function buildSkillGapInput(dna: CareerDNA, snapshot = adaptCareerDNA(dna)) {
  const track = CAREER_TRACKS.find((item) => item.id === dna.targetTrackId) ?? CAREER_TRACKS[0];
  return {
    engine: ENGINE_IDS.skillGap,
    career_dna: snapshot,
    target: {
      target_id: track.id,
      target_type: 'track',
      title: track.title,
      requirements: track.requiredSkills.map((skill) => ({
        skill_name: skill.name,
        minimum_proficiency: skill.targetProficiency,
        weight: skill.weight,
        criticality: skill.weight >= 0.2 ? 'must_have' : 'important',
        evidence_required: `Use a project or practice artifact aligned with the supplied track outcome: ${track.coreOutcomes[0] ?? track.title}.`,
      })),
    },
    skill_aliases: [],
  };
}

export function buildRoadmapInput(
  dna: CareerDNA,
  snapshot = adaptCareerDNA(dna),
  skillGap?: { gaps: { skill_name: string; priority: string; rationale: string; estimated_hours: number | null }[] },
) {
  const track = CAREER_TRACKS.find((item) => item.id === dna.targetTrackId) ?? CAREER_TRACKS[0];
  const weeklyCapacity = snapshot.constraints.weekly_hours_override ??
    (snapshot.constraints.daily_study_hours === null ? null : snapshot.constraints.daily_study_hours * 5);
  return {
    engine: ENGINE_IDS.roadmap,
    career_dna: snapshot,
    selected_track: {
      id: track.id,
      title: track.title,
      required_skills: track.requiredSkills.map((skill) => ({
        name: skill.name,
        target_proficiency: skill.targetProficiency,
        weight: skill.weight,
      })),
      core_outcomes: [...track.coreOutcomes],
    },
    skill_gap_summary: (skillGap?.gaps ?? []).map((gap) => ({
      skill: gap.skill_name,
      priority: ['critical', 'high', 'medium', 'low'].includes(gap.priority) ? gap.priority : 'medium',
      gap_reason: gap.rationale,
      estimated_hours: gap.estimated_hours ?? 0,
    })),
    learning_catalog: DEFAULT_LEARNING_MODULES.map((module) => ({
      id: module.id,
      title: module.title,
      skill_names: [module.skillName],
      estimated_hours: module.estimatedHours,
      resource_type: 'app_module',
    })),
    roadmap_constraints: {
      target_date: snapshot.constraints.target_date,
      max_milestones: 8,
      weekly_hours_assumption: weeklyCapacity,
      existing_milestone_policy: 'preserve_completed_and_active',
    },
  };
}
