import type {
  AdaptiveRoadmapResult,
  AgentIntent,
  AgentSafetyFlag,
  CareerAgentResult,
  CareerDiscoveryResult,
  CareerDnaV1,
  OpportunityInputRecord,
  OpportunityMatcherResult,
  SkillGapResult,
} from './types';
import { STAGES, STREAMS } from '../../guidance/types';
import type { guidanceContext } from './guidanceContext';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, keys: string[]): boolean {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
}

function isString(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 2000;
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.length <= 40 && value.every(isString);
}

function isBoundedNumber(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function isNullableBoundedNumber(value: unknown, min: number, max: number): value is number | null {
  return value === null || isBoundedNumber(value, min, max);
}

function isIsoDate(value: unknown): value is string {
  return isString(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(`${value}T00:00:00Z`));
}

function isIsoDateTime(value: unknown): value is string {
  return isString(value) && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(Date.parse(value));
}

function isOneOf<T extends string>(value: unknown, choices: readonly T[]): value is T {
  return typeof value === 'string' && choices.includes(value as T);
}

function validateSkill(value: unknown): boolean {
  if (!isRecord(value) || !hasExactKeys(value, [
    'id', 'name', 'category', 'proficiency', 'self_reported_level', 'evidence_basis', 'evidence_refs', 'updated_at',
  ])) return false;
  return isString(value.id) && isString(value.name) && isNullableString(value.category) &&
    (value.proficiency === null || (Number.isInteger(value.proficiency) && isBoundedNumber(value.proficiency, 0, 100))) &&
    (value.self_reported_level === null || isOneOf(value.self_reported_level, ['Beginner', 'Intermediate', 'Advanced'])) &&
    isOneOf(value.evidence_basis, ['self_reported', 'project_evidence', 'assessment', 'unknown']) &&
    isStringArray(value.evidence_refs) && (value.updated_at === null || isIsoDateTime(value.updated_at));
}

function validateProject(value: unknown): boolean {
  if (!isRecord(value) || !hasExactKeys(value, [
    'id', 'title', 'description', 'status', 'complexity', 'skills_demonstrated', 'evidence_summary', 'updated_at',
  ])) return false;
  return isString(value.id) && isString(value.title) && isString(value.description) &&
    isOneOf(value.status, ['Planned', 'In Progress', 'Completed']) &&
    isOneOf(value.complexity, ['Beginner', 'Intermediate', 'Production']) &&
    isStringArray(value.skills_demonstrated) && isString(value.evidence_summary) &&
    (value.updated_at === null || isIsoDate(value.updated_at) || isIsoDateTime(value.updated_at));
}

export function validateCareerDnaV1(value: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return ['career_dna must be an object'];
  if (!hasExactKeys(value, ['schema_version', 'profile', 'academics', 'career_intent', 'constraints', 'skills', 'projects', 'achievements', 'progress', 'source_missing_fields', 'as_of', ...(Object.hasOwn(value, 'guidance') ? ['guidance'] : [])])) {
    errors.push('career_dna has missing or unexpected top-level fields');
  }
  if (Object.hasOwn(value, 'guidance') && !validateGuidanceProfile(value.guidance)) errors.push('guidance is invalid');
  if (value.schema_version !== 'careerdna.v1') errors.push('schema_version must be careerdna.v1');
  if (!isRecord(value.profile) || !hasExactKeys(value.profile, ['display_name', 'is_demo_persona']) || !isNullableString(value.profile.display_name) || typeof value.profile.is_demo_persona !== 'boolean') errors.push('profile is invalid');
  if (!isRecord(value.academics) || !hasExactKeys(value.academics, ['degree', 'branch', 'year_of_study', 'cgpa', 'institution', 'location']) ||
    !isNullableString(value.academics.degree) || !isNullableString(value.academics.branch) ||
    !(value.academics.year_of_study === null || (Number.isInteger(value.academics.year_of_study) && isBoundedNumber(value.academics.year_of_study, 1, 8))) ||
    !isNullableBoundedNumber(value.academics.cgpa, 0, 10) || !isNullableString(value.academics.institution) || !isNullableString(value.academics.location)) errors.push('academics is invalid');
  if (!isRecord(value.career_intent) || !hasExactKeys(value.career_intent, ['primary_goal', 'target_track_id', 'interests', ...(isRecord(value.career_intent) && Object.hasOwn(value.career_intent, 'education_route_id') ? ['education_route_id'] : [])]) ||
    (Object.hasOwn(value.career_intent, 'education_route_id') && !isNullableString(value.career_intent.education_route_id)) ||
    !isNullableString(value.career_intent.primary_goal) || !isNullableString(value.career_intent.target_track_id) || !isStringArray(value.career_intent.interests)) errors.push('career_intent is invalid');
  if (!isRecord(value.constraints) || !hasExactKeys(value.constraints, ['daily_study_hours', 'weekly_hours_override', 'target_date', 'mode_preferences', 'location_preferences']) ||
    !isNullableBoundedNumber(value.constraints.daily_study_hours, 0, 16) || !isNullableBoundedNumber(value.constraints.weekly_hours_override, 0, 112) ||
    !(value.constraints.target_date === null || isIsoDate(value.constraints.target_date)) || !Array.isArray(value.constraints.mode_preferences) ||
    !value.constraints.mode_preferences.every((item) => isOneOf(item, ['remote', 'hybrid', 'onsite', 'flexible', 'unknown'])) || !isStringArray(value.constraints.location_preferences)) errors.push('constraints is invalid');
  if (!Array.isArray(value.skills) || !value.skills.every(validateSkill)) errors.push('skills is invalid');
  if (!Array.isArray(value.projects) || !value.projects.every(validateProject)) errors.push('projects is invalid');
  if (!Array.isArray(value.achievements) || !value.achievements.every((item) => isRecord(item) && hasExactKeys(item, ['title', 'category', 'date_label', 'description']) && isString(item.title) && isString(item.category) && isString(item.date_label) && isString(item.description))) errors.push('achievements is invalid');
  if (!isRecord(value.progress) || !hasExactKeys(value.progress, ['completed_milestone_titles', 'active_milestone_titles', 'completed_learning_hours']) ||
    !isStringArray(value.progress.completed_milestone_titles) || !isStringArray(value.progress.active_milestone_titles) || !isNullableBoundedNumber(value.progress.completed_learning_hours, 0, Number.MAX_SAFE_INTEGER)) errors.push('progress is invalid');
  if (!isStringArray(value.source_missing_fields)) errors.push('source_missing_fields must be a string array');
  if (!isIsoDateTime(value.as_of)) errors.push('as_of must be a valid timestamp');
  return errors;
}

export function isCareerDnaV1(value: unknown): value is CareerDnaV1 {
  return validateCareerDnaV1(value).length === 0;
}

export function validateGuidanceProfile(value: unknown): boolean {
  return isRecord(value) && hasExactKeys(value, ['stage', 'stream', 'subjects', 'strengths', 'interests', 'budget', ...(Object.hasOwn(value, 'maxYears') ? ['maxYears'] : [])]) &&
    isOneOf(value.stage, Object.keys(STAGES)) && isOneOf(value.stream, Object.keys(STREAMS)) &&
    isStringArray(value.subjects) && value.subjects.length <= 20 && isStringArray(value.strengths) && value.strengths.length <= 20 &&
    isStringArray(value.interests) && value.interests.length <= 20 &&
    isOneOf(value.budget, ['unspecified', 'cost-sensitive', 'flexible']) &&
    (!Object.hasOwn(value, 'maxYears') || isBoundedNumber(value.maxYears, 0.5, 20));
}

export function validateCareerDiscoveryResult(value: unknown, options: { allowedTrackIds: string[]; allowedEvidenceRefs: string[]; expectedRanking?: { id: string; score: number }[] }): value is CareerDiscoveryResult {
  if (!isRecord(value) || !hasExactKeys(value, ['engine', 'status', 'profile_completeness', 'recommendations', 'clarifying_questions', 'summary'])) return false;
  if (value.engine !== 'career_discovery.v1' || !isOneOf(value.status, ['ok', 'needs_more_data']) ||
    !isBoundedNumber(value.profile_completeness, 0, 100) || !Number.isInteger(value.profile_completeness) ||
    !Array.isArray(value.recommendations) || value.recommendations.length > 3 || !isStringArray(value.clarifying_questions) ||
    value.clarifying_questions.length > 3 || !isString(value.summary)) return false;
  const ranks = new Set<number>();
  const trackIds = new Set<string>();
  for (const item of value.recommendations) {
    if (!isRecord(item) || !hasExactKeys(item, ['track_id', 'rank', 'fit_score', 'confidence', 'fit_summary', 'strengths', 'unknowns', 'experiment', 'evidence_refs'])) return false;
    if (!isString(item.track_id) || !options.allowedTrackIds.includes(item.track_id) || trackIds.has(item.track_id) || !Number.isInteger(item.rank) ||
      !isBoundedNumber(item.rank, 1, 3) || ranks.has(item.rank) || !Number.isInteger(item.fit_score) ||
      !isBoundedNumber(item.fit_score, options.expectedRanking ? -100 : 0, 100) || !isOneOf(item.confidence, ['low', 'medium', 'high']) ||
      !isString(item.fit_summary) || !isStringArray(item.strengths) || !isStringArray(item.unknowns) ||
      !isString(item.experiment) || !isStringArray(item.evidence_refs) ||
      !item.evidence_refs.every((ref) => options.allowedEvidenceRefs.includes(ref))) return false;
    ranks.add(item.rank);
    trackIds.add(item.track_id);
    if (options.expectedRanking) {
      const expected = options.expectedRanking[(item.rank as number) - 1];
      if (!expected || expected.id !== item.track_id || expected.score !== item.fit_score ||
        !(item.evidence_refs as string[]).includes(`catalog[${item.track_id}]`)) return false;
    }
  }
  if ([...ranks].some((rank, index) => rank !== index + 1)) return false;
  return true;
}

export function validateSkillGapResult(value: unknown, options: {
  expectedTargetId: string;
  allowedEvidenceRefs: string[];
  requirements: { name: string; target: number | null; weight: number }[];
}): value is SkillGapResult {
  if (!isRecord(value) || !hasExactKeys(value, ['engine', 'target_id', 'overall_status', 'coverage_percent', 'gaps', 'top_priorities', 'caveats'])) return false;
  if (value.engine !== 'skill_gap.v1' || value.target_id !== options.expectedTargetId ||
    !isOneOf(value.overall_status, ['analyzable', 'partial_data', 'needs_more_data']) ||
    !isNullableBoundedNumber(value.coverage_percent, 0, 100) ||
    (value.coverage_percent !== null && !Number.isInteger(value.coverage_percent)) ||
    !Array.isArray(value.gaps) || !isStringArray(value.top_priorities) || value.top_priorities.length > 3 || !isStringArray(value.caveats)) return false;
  const seenSkillNames = new Set<string>();
  for (const item of value.gaps) {
    if (!isRecord(item) || !hasExactKeys(item, ['skill_name', 'evidence_status', 'current_proficiency', 'target_proficiency', 'gap_points', 'priority', 'rationale', 'evidence_refs', 'recommended_action', 'estimated_hours', 'confidence'])) return false;
    const requirement = options.requirements.find((candidate) => candidate.name === item.skill_name);
    if (!isString(item.skill_name) || !requirement || seenSkillNames.has(item.skill_name) || !isOneOf(item.evidence_status, ['known', 'partial', 'unknown']) ||
      !isNullableBoundedNumber(item.current_proficiency, 0, 100) || !isNullableBoundedNumber(item.target_proficiency, 0, 100) ||
      !isNullableBoundedNumber(item.gap_points, 0, 100) || !isOneOf(item.priority, ['critical', 'high', 'medium', 'low', 'clarify']) ||
      !isString(item.rationale) || !isStringArray(item.evidence_refs) || !item.evidence_refs.every((ref) => options.allowedEvidenceRefs.includes(ref)) || !isString(item.recommended_action) ||
      !isNullableBoundedNumber(item.estimated_hours, 0, 500) || !isOneOf(item.confidence, ['low', 'medium', 'high'])) return false;
    if (item.target_proficiency !== requirement.target) return false;
    if (item.gap_points !== null && (item.current_proficiency === null || item.target_proficiency === null || item.gap_points !== Math.max(0, item.target_proficiency - item.current_proficiency))) return false;
    if (item.evidence_status === 'unknown' && (item.current_proficiency !== null || item.gap_points !== null)) return false;
    if (item.current_proficiency === null && item.gap_points !== null) return false;
    if (item.evidence_status === 'known' && item.current_proficiency === null) return false;
    if (item.evidence_status === 'partial' && item.evidence_refs.length === 0) return false;
    if (item.evidence_status === 'unknown' && item.evidence_refs.length > 0) return false;
    seenSkillNames.add(item.skill_name);
  }
  if (seenSkillNames.size !== options.requirements.length || options.requirements.some((item) => !seenSkillNames.has(item.name))) return false;
  const canCalculateCoverage = value.gaps.every((item) => isRecord(item) && typeof item.current_proficiency === 'number' && typeof item.target_proficiency === 'number' && item.target_proficiency > 0);
  if (!canCalculateCoverage && value.coverage_percent !== null) return false;
  if (canCalculateCoverage && value.coverage_percent !== null) {
    const weighted = (value.gaps as Record<string, unknown>[]).reduce((sum, item) => {
      const requirement = options.requirements.find((candidate) => candidate.name === item.skill_name);
      return sum + ((item.current_proficiency as number) / (item.target_proficiency as number)) * (requirement?.weight ?? 0) * 100;
    }, 0);
    if (value.coverage_percent !== Math.max(0, Math.min(100, Math.round(weighted)))) return false;
  }
  const gaps = value.gaps as unknown[];
  const topPriorities = value.top_priorities as string[];
  if (new Set(topPriorities).size !== topPriorities.length || !topPriorities.every((name) => gaps.some((gap) => isRecord(gap) && gap.skill_name === name))) return false;
  return true;
}

export function validateAdaptiveRoadmapResult(
  value: unknown,
  options: { trackId: string; allowedCatalogIds: string[]; allowedSkillNames: string[]; weeklyCapacity: number | null; targetDate: string | null },
): value is AdaptiveRoadmapResult {
  if (!isRecord(value) || !hasExactKeys(value, ['engine', 'status', 'track_id', 'planning_assumptions', 'estimated_total_hours', 'estimated_duration_weeks', 'date_feasibility', 'milestones', 'tradeoffs', 'first_week_plan'])) return false;
  if (value.engine !== 'roadmap_architect.v1' || value.track_id !== options.trackId ||
    !isOneOf(value.status, ['ok', 'needs_more_data', 'date_infeasible']) || !isStringArray(value.planning_assumptions) ||
    !isBoundedNumber(value.estimated_total_hours, 0, 1000) || !isNullableBoundedNumber(value.estimated_duration_weeks, 0, 260) ||
    !isOneOf(value.date_feasibility, ['no_target_date', 'feasible_with_buffer', 'tight', 'not_feasible']) ||
    !Array.isArray(value.milestones) || value.milestones.length > 8 || !isStringArray(value.tradeoffs) ||
    !Array.isArray(value.first_week_plan) || value.first_week_plan.length > 7) return false;
  if (!value.planning_assumptions.some((assumption) => /15%/.test(assumption) && /(review|debug|buffer|slippage)/i.test(assumption) && /(include|inside|within|reserve)/i.test(assumption))) return false;
  if ((options.targetDate === null && value.date_feasibility !== 'no_target_date') ||
    (options.targetDate !== null && value.date_feasibility === 'no_target_date')) return false;
  if (value.status !== 'needs_more_data' && value.milestones.length < 4) return false;
  let sumHours = 0;
  let priorWeekEnd = 0;
  let maxWeek = 0;
  const milestoneIds = new Set<string>();
  for (const item of value.milestones) {
    if (!isRecord(item) || !hasExactKeys(item, ['id', 'phase', 'title', 'description', 'target_week_start', 'target_week_end', 'estimated_hours', 'linked_skills', 'completion_check', 'next_action', 'status', 'catalog_refs'])) return false;
    if (!isString(item.id) || milestoneIds.has(item.id) || !isOneOf(item.phase, ['Foundation', 'Core Engineering', 'Core Practice', 'Projects & Proof', 'Internship Readiness']) ||
      !isString(item.title) || !isString(item.description) || !Number.isInteger(item.target_week_start) || !isBoundedNumber(item.target_week_start, 1, 260) ||
      !Number.isInteger(item.target_week_end) || !isBoundedNumber(item.target_week_end, item.target_week_start as number, 260) ||
      !isBoundedNumber(item.estimated_hours, 0, 500) || !isStringArray(item.linked_skills) || !item.linked_skills.every((skill) => options.allowedSkillNames.includes(skill)) || !isString(item.completion_check) ||
      !isString(item.next_action) || !isOneOf(item.status, ['pending', 'in_progress', 'completed']) || !isStringArray(item.catalog_refs) ||
      !item.catalog_refs.every((id) => options.allowedCatalogIds.includes(id))) return false;
    milestoneIds.add(item.id);
    const duration = (item.target_week_end as number) - (item.target_week_start as number) + 1;
    if ((item.target_week_start as number) <= priorWeekEnd) return false;
    if (options.weeklyCapacity !== null && (item.estimated_hours as number) > duration * options.weeklyCapacity + 0.5) return false;
    priorWeekEnd = item.target_week_end as number;
    maxWeek = Math.max(maxWeek, priorWeekEnd);
    sumHours += item.estimated_hours as number;
  }
  if (Math.abs(sumHours - (value.estimated_total_hours as number)) > 0.5) return false;
  if (value.milestones.length > 0 && value.estimated_duration_weeks !== maxWeek) return false;
  let firstWeekHours = 0;
  for (const item of value.first_week_plan) {
    if (!isRecord(item) || !hasExactKeys(item, ['session', 'hours', 'task', 'done_when']) || !Number.isInteger(item.session) ||
      !isBoundedNumber(item.session, 1, 7) || !isBoundedNumber(item.hours, 0, 112) || !isString(item.task) || !isString(item.done_when)) return false;
    firstWeekHours += item.hours as number;
  }
  if (options.weeklyCapacity !== null && firstWeekHours > options.weeklyCapacity + 0.5) return false;
  if (options.targetDate && value.date_feasibility === 'not_feasible' && value.status !== 'date_infeasible') return false;
  if (value.date_feasibility === 'not_feasible' && value.status !== 'date_infeasible') return false;
  if (value.status === 'date_infeasible' && value.date_feasibility !== 'not_feasible') return false;
  if (options.targetDate && value.estimated_duration_weeks !== null) {
    const availableWeeks = Math.floor((Date.parse(`${options.targetDate}T23:59:59Z`) - Date.now()) / 604_800_000);
    if (availableWeeks < (value.estimated_duration_weeks as number) && (value.status !== 'date_infeasible' || value.date_feasibility !== 'not_feasible')) return false;
  }
  return true;
}

export function evaluateHardEligibility(
  snapshot: CareerDnaV1,
  record: OpportunityInputRecord,
): 'eligible' | 'not_eligible' | 'unknown' {
  if (record.hard_requirements.length === 0) {
    return 'unknown';
  }
  let sawUnknown = false;
  for (const req of record.hard_requirements) {
    if (req.field === 'academics.year_of_study' && req.operator === 'contains' && Array.isArray(req.value)) {
      if (snapshot.academics.year_of_study === null) {
        sawUnknown = true;
      } else if (!req.value.includes(snapshot.academics.year_of_study)) {
        return 'not_eligible';
      }
    } else if (req.field === 'academics.cgpa' && req.operator === 'gte' && typeof req.value === 'number') {
      if (snapshot.academics.cgpa === null) {
        sawUnknown = true;
      } else if (snapshot.academics.cgpa < req.value) {
        return 'not_eligible';
      }
    } else {
      sawUnknown = true;
    }
  }
  return sawUnknown ? 'unknown' : 'eligible';
}

const FORBIDDEN_DEMO_LIVE_RE = /\b(open now|apply by|currently hiring|live deadline)\b/i;

export function validateOpportunityMatcherResult(
  value: unknown,
  options: {
    snapshot: CareerDnaV1;
    suppliedOpportunities: OpportunityInputRecord[];
    maxResults: number;
    includeNonEligible: boolean;
  },
): value is OpportunityMatcherResult {
  if (!isRecord(value) || !hasExactKeys(value, ['engine', 'status', 'results', 'excluded_count', 'data_caveat'])) {
    return false;
  }
  if (
    value.engine !== 'opportunity_matcher.v1' ||
    !isOneOf(value.status, ['ok', 'no_matches', 'no_data']) ||
    !Array.isArray(value.results) ||
    value.results.length > options.maxResults ||
    !Number.isInteger(value.excluded_count) ||
    !isBoundedNumber(value.excluded_count, 0, options.suppliedOpportunities.length) ||
    !isString(value.data_caveat) ||
    !value.data_caveat.trim()
  ) {
    return false;
  }

  const byId = new Map(options.suppliedOpportunities.map((item) => [item.id, item]));
  const seenIds = new Set<string>();
  const ranks = new Set<number>();

  for (const item of value.results) {
    if (!isRecord(item) || !hasExactKeys(item, [
      'opportunity_id', 'rank', 'match_score', 'eligibility_status', 'source_status', 'verified_at',
      'match_reasons', 'gaps', 'recommended_next_step', 'score_breakdown',
    ])) return false;

    const supplied = isString(item.opportunity_id) ? byId.get(item.opportunity_id) : undefined;
    if (!supplied || seenIds.has(supplied.id)) return false;
    seenIds.add(supplied.id);

    if (
      !Number.isInteger(item.rank) ||
      !isBoundedNumber(item.rank, 1, options.maxResults) ||
      ranks.has(item.rank) ||
      !Number.isInteger(item.match_score) ||
      !isBoundedNumber(item.match_score, 0, 100) ||
      !isOneOf(item.eligibility_status, ['eligible', 'not_eligible', 'unknown']) ||
      item.source_status !== supplied.source_status ||
      item.verified_at !== supplied.verified_at ||
      !isStringArray(item.match_reasons) ||
      !isStringArray(item.gaps) ||
      !isString(item.recommended_next_step) ||
      !isRecord(item.score_breakdown) ||
      !hasExactKeys(item.score_breakdown, [
        'goal_relevance', 'skill_relevance', 'eligibility_information', 'constraint_fit',
      ])
    ) {
      return false;
    }

    const sb = item.score_breakdown;
    if (
      !Number.isInteger(sb.goal_relevance) || !isBoundedNumber(sb.goal_relevance, 0, 40) ||
      !Number.isInteger(sb.skill_relevance) || !isBoundedNumber(sb.skill_relevance, 0, 30) ||
      !Number.isInteger(sb.eligibility_information) || !isBoundedNumber(sb.eligibility_information, 0, 20) ||
      !Number.isInteger(sb.constraint_fit) || !isBoundedNumber(sb.constraint_fit, 0, 10)
    ) {
      return false;
    }

    const total = (sb.goal_relevance as number) + (sb.skill_relevance as number) + (sb.eligibility_information as number) + (sb.constraint_fit as number);
    if (total !== item.match_score) return false;

    const expectedEligibility = evaluateHardEligibility(options.snapshot, supplied);
    if (expectedEligibility === 'not_eligible' && item.eligibility_status !== 'not_eligible') return false;
    if (expectedEligibility === 'unknown' && item.eligibility_status === 'eligible') return false;
    if (!options.includeNonEligible && item.eligibility_status === 'not_eligible') return false;

    if (supplied.source_status === 'illustrative_demo') {
      const textToCheck = [item.recommended_next_step, ...item.match_reasons, ...item.gaps].join(' ');
      if (FORBIDDEN_DEMO_LIVE_RE.test(textToCheck)) return false;
    }

    ranks.add(item.rank);
  }

  if ([...ranks].sort((a, b) => a - b).some((rank, index) => rank !== index + 1)) {
    return false;
  }

  return true;
}

const VALID_AGENT_INTENTS: readonly AgentIntent[] = [
  'discover_track', 'understand_gap', 'plan_learning', 'project_advice',
  'opportunity_advice', 'profile_question', 'general_career_question', 'other',
];

const VALID_SAFETY_FLAGS: readonly AgentSafetyFlag[] = [
  'unverified_external_claim', 'contradictory_profile_data', 'sensitive_data_request',
  'high_stakes_advice', 'possible_prompt_injection', 'none',
];

const VALID_ACTION_TYPES = ['navigate', 'run_engine', 'create_draft', 'practice_task', 'verify_external'] as const;
const VALID_ACTION_ROUTES = ['discover', 'roadmap', 'learn', 'projects', 'opportunities', 'profile'] as const;

export function validateCareerAgentResult(value: unknown, options?: { maxActions?: number; allowedEvidenceRefs?: string[]; requireEvidence?: boolean; requiredEvidenceRefs?: string[] }): value is CareerAgentResult {
  const maxActions = options?.maxActions ?? 3;
  if (!isRecord(value) || !hasExactKeys(value, [
    'engine', 'intent', 'answer', 'confidence', 'evidence_refs',
    'uncertainties', 'clarifying_questions', 'suggested_actions', 'safety_flags',
  ])) {
    return false;
  }
  if (
    value.engine !== 'career_agent.v1' ||
    !isOneOf(value.intent, VALID_AGENT_INTENTS) ||
    !isString(value.answer) ||
    value.answer.trim().length === 0 ||
    value.answer.length > 1800 ||
    !isOneOf(value.confidence, ['low', 'medium', 'high']) ||
    !isStringArray(value.evidence_refs) ||
    !isStringArray(value.uncertainties) ||
    !isStringArray(value.clarifying_questions) ||
    value.clarifying_questions.length > 2 ||
    !Array.isArray(value.suggested_actions) ||
    value.suggested_actions.length > maxActions ||
    !Array.isArray(value.safety_flags) ||
    value.safety_flags.length === 0 ||
    !value.safety_flags.every((flag) => isOneOf(flag, VALID_SAFETY_FLAGS))
  ) {
    return false;
  }

  if (options?.allowedEvidenceRefs && !value.evidence_refs.every((ref) => options.allowedEvidenceRefs!.includes(ref))) return false;
  if (options?.requireEvidence && value.evidence_refs.length === 0) return false;
  const evidenceRefs = value.evidence_refs;
  if (options?.requiredEvidenceRefs && !options.requiredEvidenceRefs.every((ref) => evidenceRefs.includes(ref))) return false;
  if (/\b(guaranteed (admission|job|internship)|you (are|will be) (admitted|licensed|hired)|currently hiring|open now|apply by \d|definitely eligible)\b/i.test(value.answer)) return false;

  for (const action of value.suggested_actions) {
    if (!isRecord(action) || !hasExactKeys(action, [
      'action_type', 'title', 'description', 'target_route', 'requires_confirmation',
    ])) return false;
    if (
      !isOneOf(action.action_type, VALID_ACTION_TYPES) ||
      !isString(action.title) || !action.title.trim() ||
      !isString(action.description) || !action.description.trim() ||
      !(action.target_route === null || isOneOf(action.target_route, VALID_ACTION_ROUTES)) ||
      typeof action.requires_confirmation !== 'boolean'
    ) {
      return false;
    }
    if (action.action_type === 'create_draft' && action.requires_confirmation !== true) return false;
  }

  return true;
}

/** Provider prose may explain supplied evidence; it cannot introduce source links or dates. */
export function validateGuidanceGrounding(value: unknown, context: ReturnType<typeof guidanceContext>, kind: 'agent' | 'roadmap' | 'discovery'): boolean {
  if (!isRecord(value)) return false;
  const text = JSON.stringify(value);
  const allowedUrls = context.careers.flatMap((career) => [career.resource.url, ...career.routes.map((route) => route.source.url)]);
  const urls = text.match(/https?:\/\/[^\s"<>]+/g) ?? [];
  if (urls.some((url) => !allowedUrls.some((allowed) => allowed === url.replace(/[.,;)]$/, '')))) return false;
  const withoutUrls = text.replace(/https?:\/\/[^\s"<>]+/g, '');
  if (/\b\d{4}-\d{2}-\d{2}\b|\b(?:guaranteed admission|you (?:are|will be) (?:eligible|admitted|licensed|hired)|eligibility confirmed|alternative route is licen[cs]e.equivalent|currently hiring|open now)\b/i.test(withoutUrls)) return false;
  if (/₹|\$\s*\d|\b(?:salary|tuition|fees?|scholarship amount)\s*(?:is|of|:)?\s*\d/i.test(withoutUrls)) return false;
  if (kind === 'discovery') {
    if (!Array.isArray(value.recommendations)) return false;
    return value.recommendations.every((item) => {
      if (!isRecord(item)) return false;
      const career = context.careers.find((candidate) => candidate.id === item.track_id);
      return career && item.experiment === `${career.project.title}: ${career.project.task} Deliverable: ${career.project.deliverable}`;
    });
  }
  if (kind === 'agent' && value.intent === 'plan_learning') {
    if (typeof value.answer !== 'string') return false;
    const answer = value.answer;
    if (context.weekly_hours === null) return /budget|capacity|hours/i.test(answer) && /record|set|missing|not recorded|not invent/i.test(answer);
    if (!context.weekly_actions.every((action) => answer.includes(`${action.hours} hours: ${action.task}`))) return false;
  }
  if (kind !== 'roadmap') return true;
  const career = context.careers.find((item) => item.id === context.selected_career_id);
  const selectedRoute = career?.routes.find((route) => route.id === context.selected_education_route_id);
  if (!career || !selectedRoute) return value.status === 'needs_more_data' && Array.isArray(value.milestones) && value.milestones.length === 0;
  if (value.status === 'needs_more_data') return Array.isArray(value.milestones) && value.milestones.length === 0;
  if (!Array.isArray(value.planning_assumptions) || !value.planning_assumptions.some((item) => typeof item === 'string' && item.includes(selectedRoute.title) && item.includes(selectedRoute.evaluation.label) && item.includes(selectedRoute.source.url))) return false;
  if (!Array.isArray(value.milestones) || !value.milestones.some((item) => isRecord(item) && item.title === career.project.title) ||
    !value.milestones.some((item) => isRecord(item) && typeof item.description === 'string' && item.description.includes(selectedRoute.title))) return false;
  return true;
}
