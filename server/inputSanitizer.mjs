const INPUT_FIELDS = {
  'career_discovery.v1': ['engine', 'career_dna', 'candidate_tracks', 'discovery_preferences'],
  'skill_gap.v1': ['engine', 'career_dna', 'target', 'skill_aliases'],
  'roadmap_architect.v1': [
    'engine',
    'career_dna',
    'selected_track',
    'skill_gap_summary',
    'learning_catalog',
    'roadmap_constraints',
  ],
  'opportunity_matcher.v1': ['engine', 'career_dna', 'opportunities', 'matching_options'],
  'career_agent.v1': [
    'engine',
    'career_dna',
    'user_message',
    'recent_context',
    'available_evidence',
    'agent_options',
  ],
};

const CAREER_DNA_FIELDS = [
  'schema_version',
  'profile',
  'academics',
  'career_intent',
  'constraints',
  'skills',
  'projects',
  'achievements',
  'progress',
  'source_missing_fields',
  'as_of',
];

const OBJECT_FIELDS = {
  academics: ['degree', 'branch', 'year_of_study', 'cgpa', 'institution', 'location'],
  career_intent: ['primary_goal', 'target_track_id', 'interests'],
  constraints: [
    'daily_study_hours',
    'weekly_hours_override',
    'target_date',
    'mode_preferences',
    'location_preferences',
  ],
  progress: [
    'completed_milestone_titles',
    'active_milestone_titles',
    'completed_learning_hours',
  ],
};

const ARRAY_ITEM_FIELDS = {
  skills: [
    'id', 'name', 'category', 'proficiency', 'self_reported_level',
    'evidence_basis', 'evidence_refs', 'updated_at',
  ],
  projects: [
    'id', 'title', 'description', 'status', 'complexity',
    'skills_demonstrated', 'evidence_summary', 'updated_at',
  ],
  achievements: ['title', 'category', 'date_label', 'description'],
};

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pickKnownFields(value, fields) {
  if (!isRecord(value)) return value;
  return Object.fromEntries(fields.filter((field) => Object.hasOwn(value, field)).map((field) => [field, value[field]]));
}

function projectCareerDna(value) {
  if (!isRecord(value)) return value;

  const projected = {};
  for (const field of CAREER_DNA_FIELDS) {
    if (!Object.hasOwn(value, field)) continue;
    if (field === 'profile') {
      if (!isRecord(value.profile)) {
        projected.profile = value.profile;
      } else {
        projected.profile = {
          display_name: null,
          ...(typeof value.profile.is_demo_persona === 'boolean'
            ? { is_demo_persona: value.profile.is_demo_persona }
            : {}),
        };
      }
    } else if (Object.hasOwn(OBJECT_FIELDS, field)) {
      projected[field] = pickKnownFields(value[field], OBJECT_FIELDS[field]);
    } else if (Object.hasOwn(ARRAY_ITEM_FIELDS, field) && Array.isArray(value[field])) {
      const itemFields = ARRAY_ITEM_FIELDS[field];
      projected[field] = value[field].map((item) => pickKnownFields(item, itemFields));
    } else {
      projected[field] = value[field];
    }
  }
  return projected;
}

/**
 * Keep the proxy's provider payload within the documented request envelope and
 * ensure unknown Career DNA fields (including direct identifiers) are not forwarded.
 */
export function sanitizeEngineInput(engine, input) {
  const allowedFields = INPUT_FIELDS[engine];
  if (!allowedFields || !isRecord(input)) return null;
  if (Object.keys(input).some((field) => !allowedFields.includes(field))) return null;
  if (input.engine !== engine || !isRecord(input.career_dna) || input.career_dna.schema_version !== 'careerdna.v1') {
    return null;
  }

  return {
    ...input,
    career_dna: projectCareerDna(input.career_dna),
  };
}

export function sanitizeRepairRequest(value) {
  if (!isRecord(value)) return null;
  const keys = Object.keys(value);
  if (keys.some((key) => !['errors', 'previous_output'].includes(key))) return null;
  if (
    !Array.isArray(value.errors) ||
    value.errors.length === 0 ||
    value.errors.length > 8 ||
    !value.errors.every((error) => typeof error === 'string' && error.length <= 500) ||
    !Object.hasOwn(value, 'previous_output')
  ) return null;

  return {
    errors: [...value.errors],
    previous_output: value.previous_output,
  };
}
