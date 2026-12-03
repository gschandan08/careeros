import type { CareerDNA } from '../../types/career';

export interface CareerDnaV1 {
  schema_version: 'careerdna.v1';
  profile: { display_name: string | null; is_demo_persona: boolean };
  academics: {
    degree: string | null;
    branch: string | null;
    year_of_study: number | null;
    cgpa: number | null;
    institution: string | null;
    location: string | null;
  };
  career_intent: {
    primary_goal: string | null;
    target_track_id: string | null;
    interests: string[];
  };
  constraints: {
    daily_study_hours: number | null;
    weekly_hours_override: number | null;
    target_date: string | null;
    mode_preferences: ('remote' | 'hybrid' | 'onsite' | 'flexible' | 'unknown')[];
    location_preferences: string[];
  };
  skills: {
    id: string;
    name: string;
    category: string | null;
    proficiency: number | null;
    self_reported_level: 'Beginner' | 'Intermediate' | 'Advanced' | null;
    evidence_basis: 'self_reported' | 'project_evidence' | 'assessment' | 'unknown';
    evidence_refs: string[];
    updated_at: string | null;
  }[];
  projects: {
    id: string;
    title: string;
    description: string;
    status: 'Planned' | 'In Progress' | 'Completed';
    complexity: 'Beginner' | 'Intermediate' | 'Production';
    skills_demonstrated: string[];
    evidence_summary: string;
    updated_at: string | null;
  }[];
  achievements: { title: string; category: string; date_label: string; description: string }[];
  progress: {
    completed_milestone_titles: string[];
    active_milestone_titles: string[];
    completed_learning_hours: number | null;
  };
  source_missing_fields: string[];
  as_of: string;
}

export interface EngineRun<T> {
  data: T;
  source: 'gemini' | 'fallback';
  message?: string;
}

export interface DiscoveryRecommendation {
  track_id: string;
  rank: number;
  fit_score: number;
  confidence: 'low' | 'medium' | 'high';
  fit_summary: string;
  strengths: string[];
  unknowns: string[];
  experiment: string;
  evidence_refs: string[];
}

export interface CareerDiscoveryResult {
  engine: 'career_discovery.v1';
  status: 'ok' | 'needs_more_data';
  profile_completeness: number;
  recommendations: DiscoveryRecommendation[];
  clarifying_questions: string[];
  summary: string;
}

export interface SkillGapItem {
  skill_name: string;
  evidence_status: 'known' | 'partial' | 'unknown';
  current_proficiency: number | null;
  target_proficiency: number | null;
  gap_points: number | null;
  priority: 'critical' | 'high' | 'medium' | 'low' | 'clarify';
  rationale: string;
  evidence_refs: string[];
  recommended_action: string;
  estimated_hours: number | null;
  confidence: 'low' | 'medium' | 'high';
}

export interface SkillGapResult {
  engine: 'skill_gap.v1';
  target_id: string;
  overall_status: 'analyzable' | 'partial_data' | 'needs_more_data';
  coverage_percent: number | null;
  gaps: SkillGapItem[];
  top_priorities: string[];
  caveats: string[];
}

export interface RoadmapMilestoneDraft {
  id: string;
  phase: 'Foundation' | 'Core Engineering' | 'Projects & Proof' | 'Internship Readiness';
  title: string;
  description: string;
  target_week_start: number;
  target_week_end: number;
  estimated_hours: number;
  linked_skills: string[];
  completion_check: string;
  next_action: string;
  status: 'pending' | 'in_progress' | 'completed';
  catalog_refs: string[];
}

export interface AdaptiveRoadmapResult {
  engine: 'roadmap_architect.v1';
  status: 'ok' | 'needs_more_data' | 'date_infeasible';
  track_id: string;
  planning_assumptions: string[];
  estimated_total_hours: number;
  estimated_duration_weeks: number | null;
  date_feasibility: 'no_target_date' | 'feasible_with_buffer' | 'tight' | 'not_feasible';
  milestones: RoadmapMilestoneDraft[];
  tradeoffs: string[];
  first_week_plan: { session: number; hours: number; task: string; done_when: string }[];
}

export interface CareerDNAEngineInput {
  career_dna: CareerDnaV1;
}

export function engineTimestamp(dna: CareerDNA): string {
  const parsed = Date.parse(dna.updatedAt);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : new Date().toISOString();
}
