import { ENGINE_CONFIG } from './enginePrompts.mjs';

const INPUT_FIELDS = {
  'career_discovery.v1': [
    'engine',
    'career_dna',
    'candidate_tracks',
    'discovery_preferences',
    'guidance_context',
  ],
  'skill_gap.v1': ['engine', 'career_dna', 'target', 'skill_aliases', 'guidance_context'],
  'roadmap_architect.v1': [
    'engine',
    'career_dna',
    'selected_track',
    'skill_gap_summary',
    'learning_catalog',
    'roadmap_constraints',
    'guidance_context',
  ],
  'opportunity_matcher.v1': [
    'engine',
    'career_dna',
    'opportunities',
    'matching_options',
    'guidance_context',
  ],
  'career_agent.v1': [
    'engine',
    'career_dna',
    'user_message',
    'recent_context',
    'available_evidence',
    'agent_options',
    'guidance_context',
  ],
};
const STAGES = ['class10', 'intermediate', 'diploma', 'iti', 'ug', 'pg', 'research', 'working'];
const STREAMS = [
  'undecided',
  'pcm',
  'pcb',
  'mec',
  'cec',
  'hec',
  'commerce',
  'humanities',
  'arts',
  'vocational',
  'other',
];
const text = (max = 2000) => ({ type: 'string', maxLength: max });
const num = (min, max) => ({ type: 'number', minimum: min, maximum: max });
const choice = (values) => ({ type: 'string', enum: values });
const nullable = (schema) => ({ ...schema, type: [schema.type, 'null'] });
const bool = { type: 'boolean' };
const object = (properties) => ({ type: 'object', properties });
const list = (items, maxItems = 20) => ({ type: 'array', items, maxItems });
const texts = (maxItems = 20, maxLength = 300) => list(text(maxLength), maxItems);
const id = { ...text(100), pattern: '^[a-zA-Z0-9][a-zA-Z0-9:_-]{0,99}$' };
const source = object({ title: text(200), url: { ...text(500), pattern: '^https://[^\\s]+$' } });
const requiredSkill = object({
  name: text(100),
  target_proficiency: nullable(num(0, 100)),
  weight: num(0, 1),
});
const guidance = object({
  stage: choice(STAGES),
  stream: choice(STREAMS),
  subjects: texts(),
  strengths: texts(),
  interests: texts(),
  maxYears: num(0.5, 20),
  budget: choice(['unspecified', 'cost-sensitive', 'flexible']),
});
const route = object({
  id,
  title: text(200),
  qualification: text(300),
  entry_stage: choice(STAGES),
  subjects: texts(),
  exams: texts(),
  duration: text(200),
  steps: texts(6, 1000),
  regulated: bool,
  source,
  evaluation: object({ status: text(100), label: text(300), reasons: texts(16, 1000) }),
});
const guidanceContext = object({
  stage: choice(STAGES),
  stage_label: text(100),
  stream: choice(STREAMS),
  stream_label: text(100),
  selected_career_id: nullable(id),
  selected_education_route_id: nullable(id),
  goal: nullable(text(300)),
  eligibility_policy: text(1000),
  weekly_hours: nullable(num(0, 112)),
  weekly_actions: list(object({ hours: num(0, 112), task: text(500), done_when: text(1000) }), 3),
  careers: list(
    object({
      id,
      title: text(200),
      domain: text(200),
      score: num(-100, 100),
      reasons: texts(6, 1000),
      skills: texts(8, 100),
      project: object({ title: text(300), task: text(1500), deliverable: text(1000) }),
      resource: source,
      routes: list(route, 2),
    }),
    4
  ),
});
const dna = object({
  schema_version: choice(['careerdna.v1']),
  profile: object({ display_name: nullable(text(100)), is_demo_persona: bool }),
  academics: object({
    degree: nullable(text(200)),
    branch: nullable(text(200)),
    year_of_study: nullable(num(1, 8)),
    cgpa: nullable(num(0, 10)),
    institution: nullable(text(200)),
    location: nullable(text(200)),
  }),
  career_intent: object({
    primary_goal: nullable(text(500)),
    target_track_id: nullable(id),
    education_route_id: nullable(id),
    interests: texts(),
  }),
  constraints: object({
    daily_study_hours: nullable(num(0, 16)),
    weekly_hours_override: nullable(num(0, 112)),
    target_date: nullable(text(10)),
    mode_preferences: list(choice(['remote', 'hybrid', 'onsite', 'flexible', 'unknown']), 5),
    location_preferences: texts(5),
  }),
  guidance,
  skills: list(
    object({
      id,
      name: text(100),
      category: nullable(text(100)),
      proficiency: nullable(num(0, 100)),
      self_reported_level: nullable(choice(['Beginner', 'Intermediate', 'Advanced'])),
      evidence_basis: choice(['self_reported', 'project_evidence', 'assessment', 'unknown']),
      evidence_refs: texts(20, 100),
      updated_at: nullable(text(40)),
    }),
    40
  ),
  projects: list(
    object({
      id,
      title: text(300),
      description: text(),
      status: choice(['Planned', 'In Progress', 'Completed']),
      complexity: choice(['Beginner', 'Intermediate', 'Production']),
      skills_demonstrated: texts(),
      evidence_summary: text(),
      updated_at: nullable(text(40)),
    }),
    20
  ),
  achievements: list(
    object({ title: text(300), category: text(100), date_label: text(100), description: text() }),
    20
  ),
  progress: object({
    completed_milestone_titles: texts(40),
    active_milestone_titles: texts(40),
    completed_learning_hours: nullable(num(0, 1000000)),
  }),
  source_missing_fields: texts(40, 100),
  as_of: text(40),
});
const track = object({
  id,
  title: text(200),
  description: text(),
  required_skills: list(requiredSkill, 12),
  ideal_for_interests: texts(),
  core_outcomes: texts(8, 1000),
  deterministic_score: num(-100, 100),
  deterministic_reasons: texts(6, 1000),
});
const opportunity = object({
  id,
  title: text(300),
  organization: text(200),
  category: text(100),
  target_years: list(num(1, 8), 8),
  min_cgpa: nullable(num(0, 10)),
  relevant_skills: texts(),
  relevant_tracks: texts(4, 100),
  mode: nullable(text(100)),
  location: nullable(text(200)),
  summary: text(),
  cycle_note: nullable(text(500)),
  is_demo_sample: bool,
  source_status: choice(['verified_current', 'provided_unverified', 'illustrative_demo']),
  verified_at: nullable(text(40)),
  hard_requirements: list(
    object({
      field: choice(['academics.year_of_study', 'academics.cgpa']),
      operator: choice(['eq', 'gte', 'lte', 'contains']),
      value: { type: ['number', 'array'], minimum: 0, maximum: 10, items: num(0, 10), maxItems: 8 },
    }),
    8
  ),
});
const schemas = {
  engine: text(100),
  career_dna: dna,
  guidance_context: guidanceContext,
  candidate_tracks: list(track, 4),
  discovery_preferences: object({
    max_recommendations: num(1, 3),
    student_question: nullable(text(1000)),
  }),
  target: object({
    target_id: id,
    target_type: choice(['track']),
    title: text(200),
    requirements: list(
      object({
        skill_name: text(100),
        minimum_proficiency: nullable(num(0, 100)),
        weight: num(0, 1),
        criticality: choice(['must_have', 'important']),
        evidence_required: text(1000),
      }),
      12
    ),
  }),
  skill_aliases: list(object({ canonical_name: text(100), aliases: texts(8, 100) }), 20),
  selected_track: track,
  skill_gap_summary: list(
    object({
      skill: text(100),
      priority: choice(['critical', 'high', 'medium', 'low']),
      gap_reason: text(),
      estimated_hours: num(0, 500),
    }),
    12
  ),
  learning_catalog: list(
    object({
      id,
      title: text(300),
      skill_names: texts(8, 100),
      estimated_hours: num(0, 500),
      resource_type: text(100),
    }),
    12
  ),
  roadmap_constraints: object({
    target_date: nullable(text(10)),
    max_milestones: num(1, 8),
    weekly_hours_assumption: nullable(num(0, 112)),
    existing_milestone_policy: choice(['preserve_completed_and_active']),
  }),
  opportunities: list(opportunity, 20),
  matching_options: object({
    max_results: num(1, 10),
    include_non_eligible: bool,
    score_version: choice(['match-v1']),
  }),
  user_message: text(2000),
  recent_context: list(object({ role: choice(['user', 'agent']), text: text(1000) }), 8),
  available_evidence: object({
    discovery_result: nullable(ENGINE_CONFIG['career_discovery.v1'].schema),
    gap_result: nullable(ENGINE_CONFIG['skill_gap.v1'].schema),
    roadmap_result: nullable(ENGINE_CONFIG['roadmap_architect.v1'].schema),
    opportunity_result: nullable(ENGINE_CONFIG['opportunity_matcher.v1'].schema),
    trusted_knowledge: list(
      object({
        id,
        text: text(2000),
        source_type: choice(['app_catalog', 'user_supplied']),
        as_of: text(40),
      }),
      6
    ),
  }),
  agent_options: object({
    max_actions: num(1, 3),
    answer_style: choice(['concise']),
    allow_profile_mutation: { type: 'boolean', enum: [false] },
  }),
};

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Project every nesting level; a record can never be smuggled into a scalar field. */
function project(value, schema, depth = 0) {
  if (depth > 12) throw new Error('Depth limit');
  const types = Array.isArray(schema.type) ? schema.type : [schema.type];
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  if (
    !types.includes(type) &&
    !(type === 'number' && types.includes('integer') && Number.isInteger(value))
  )
    throw new Error('Invalid field type');
  if (schema.enum && !schema.enum.includes(value)) throw new Error('Invalid enum');
  if (type === 'null') return null;
  if (type === 'string') {
    if (
      value.length > (schema.maxLength ?? 2000) ||
      (schema.pattern && !new RegExp(schema.pattern).test(value))
    )
      throw new Error('Invalid string');
    return value;
  }
  if (type === 'number') {
    if (
      !Number.isFinite(value) ||
      value < (schema.minimum ?? -100) ||
      value > (schema.maximum ?? 1000000)
    )
      throw new Error('Invalid number');
    return value;
  }
  if (type === 'array') {
    if (value.length > (schema.maxItems ?? 20)) throw new Error('Array limit');
    return value.map((item) => project(item, schema.items, depth + 1));
  }
  if (type === 'object') {
    if (!isRecord(value) || Object.keys(value).length > 64) throw new Error('Invalid object');
    if (schema.required?.some((key) => !Object.hasOwn(value, key)))
      throw new Error('Missing required nested field');
    return Object.fromEntries(
      Object.entries(schema.properties ?? {})
        .filter(([key]) => Object.hasOwn(value, key))
        .map(([key, fieldSchema]) => [key, project(value[key], fieldSchema, depth + 1)])
    );
  }
  return value;
}

function validScopedIds(input) {
  const candidates = input.candidate_tracks ?? input.guidance_context?.careers;
  if (candidates) {
    const ids = candidates.map((item) => item.id);
    if (ids.some((value) => typeof value !== 'string') || new Set(ids).size !== ids.length)
      return false;
  }
  const context = input.guidance_context;
  if (!context) return true;
  if (!Array.isArray(context.careers) || context.careers.length === 0) return false;
  const ids = new Set(context.careers.map((item) => item.id));
  if (
    context.selected_career_id !== null &&
    context.selected_career_id !== undefined &&
    !ids.has(context.selected_career_id)
  )
    return false;
  const selectedCareer = context.careers.find((item) => item.id === context.selected_career_id);
  if (
    context.selected_education_route_id &&
    !selectedCareer?.routes?.some((item) => item.id === context.selected_education_route_id)
  )
    return false;
  const snapshotRoute = input.career_dna.career_intent?.education_route_id;
  if (snapshotRoute && snapshotRoute !== context.selected_education_route_id) return false;
  if (context.weekly_actions) {
    if (
      context.weekly_actions.some(
        (action) => typeof action.hours !== 'number' || !action.task || !action.done_when
      )
    )
      return false;
    const hours = context.weekly_actions.reduce((sum, action) => sum + action.hours, 0);
    if (hours > (context.weekly_hours ?? 0) + 0.001) return false;
    const daily = input.career_dna.constraints?.daily_study_hours;
    if (
      typeof daily === 'number' &&
      context.weekly_hours !== null &&
      context.weekly_hours > daily * 5
    )
      return false;
  }
  const selected = input.target?.target_id ?? input.selected_track?.id;
  if (selected && selected !== 'exploring' && selected !== context.selected_career_id) return false;
  if (input.candidate_tracks && input.candidate_tracks.some((item) => !ids.has(item.id)))
    return false;
  const evidence = input.available_evidence;
  if (evidence?.discovery_result?.recommendations?.some((item) => !ids.has(item.track_id)))
    return false;
  const target = context.selected_career_id ?? 'exploring';
  if (evidence?.gap_result && evidence.gap_result.target_id !== target) return false;
  if (evidence?.roadmap_result && evidence.roadmap_result.track_id !== target) return false;
  return true;
}

export function sanitizeEngineInput(engine, input) {
  const fields = INPUT_FIELDS[engine];
  if (!fields || !isRecord(input) || Object.keys(input).some((field) => !fields.includes(field)))
    return null;
  if (
    input.engine !== engine ||
    !isRecord(input.career_dna) ||
    input.career_dna.schema_version !== 'careerdna.v1'
  )
    return null;
  try {
    const result = project(
      input,
      object(Object.fromEntries(fields.map((field) => [field, schemas[field]])))
    );
    if (result.career_dna.profile) result.career_dna.profile.display_name = null;
    if (
      result.career_dna.guidance &&
      ['stage', 'stream', 'subjects', 'strengths', 'interests', 'budget'].some(
        (key) => !Object.hasOwn(result.career_dna.guidance, key)
      )
    )
      return null;
    if (!validScopedIds(result) || JSON.stringify(result).length > 60000) return null;
    return result;
  } catch {
    return null;
  }
}

// Repair diagnostics are another provider input: bound and strip unknown fields too.
const repairKeys = new Set(['rank']);
function collectKeys(schema) {
  Object.entries(schema.properties ?? {}).forEach(([key, value]) => {
    repairKeys.add(key);
    collectKeys(value);
  });
  if (schema.items) collectKeys(schema.items);
}
Object.values(ENGINE_CONFIG).forEach((config) => collectKeys(config.schema));
function boundedRepair(value, depth = 0) {
  if (depth > 10) throw new Error('Repair depth');
  if (value === null || typeof value === 'boolean') return value;
  if (typeof value === 'string' && value.length <= 2000) return value;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (Array.isArray(value) && value.length <= 40)
    return value.map((item) => boundedRepair(item, depth + 1));
  if (isRecord(value) && Object.keys(value).length <= 64)
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => repairKeys.has(key))
        .map(([key, item]) => [key, boundedRepair(item, depth + 1)])
    );
  throw new Error('Invalid repair data');
}
export function sanitizeRepairRequest(value) {
  if (
    !isRecord(value) ||
    Object.keys(value).some((key) => !['errors', 'previous_output'].includes(key))
  )
    return null;
  if (
    !Array.isArray(value.errors) ||
    !value.errors.length ||
    value.errors.length > 8 ||
    !value.errors.every((error) => typeof error === 'string' && error.length <= 500) ||
    !Object.hasOwn(value, 'previous_output')
  )
    return null;
  try {
    const result = {
      errors: [...value.errors],
      previous_output: boundedRepair(value.previous_output),
    };
    return JSON.stringify(result).length <= 20000 ? result : null;
  } catch {
    return null;
  }
}
