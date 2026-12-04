import { CAREER_TRACKS, DEFAULT_LEARNING_MODULES } from '../../data/demoPersona';
import { CATALOG, findCareer } from '../../guidance/catalog';
import { guidanceContext, guidanceEvidenceRefs, rankedCandidates, usesGuidance } from './guidanceContext';
import type { CareerDNA, CareerTrack, OpportunityItem } from '../../types/career';
import { getAllOpportunities } from '../../utils/careerCalculations';
import { adaptCareerDNA, parseYearOfStudy } from './careerDnaAdapter';
import { validateAdaptiveRoadmapResult, validateCareerDiscoveryResult, validateOpportunityMatcherResult, validateSkillGapResult } from './validation';
import type {
  AdaptiveRoadmapResult,
  CareerDiscoveryResult,
  CareerDnaV1,
  OpportunityInputRecord,
  OpportunityMatcherResult,
  SkillGapResult,
} from './types';

export const ENGINE_IDS = {
  discovery: 'career_discovery.v1',
  skillGap: 'skill_gap.v1',
  roadmap: 'roadmap_architect.v1',
  opportunityMatcher: 'opportunity_matcher.v1',
  careerAgent: 'career_agent.v1',
} as const;

export const ALLOWED_TRACK_IDS = [...new Set([...CATALOG.map((career) => career.id), ...CAREER_TRACKS.map((track) => track.id)])];

function selectedEngineTrack(dna: CareerDNA) {
  const career = usesGuidance(dna) ? findCareer(dna.targetTrackId) : undefined;
  if (career) return {
    id: career.id, title: career.title,
    requiredSkills: career.skills.slice(0, 8).map((name) => ({ name, targetProficiency: null, weight: 1 / Math.min(8, career.skills.length) })),
    coreOutcomes: [career.project.deliverable],
  };
  if (usesGuidance(dna)) return { id: 'exploring', title: 'Exploring career directions', requiredSkills: [], coreOutcomes: ['Compare pathways and try an interest experiment.'] };
  return CAREER_TRACKS.find((item) => item.id === dna.targetTrackId) ?? CAREER_TRACKS[0];
}

function optionalGuidanceContext(dna: CareerDNA) {
  return usesGuidance(dna) ? { guidance_context: guidanceContext(dna) } : {};
}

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
    ...(dna.guidance ? ['guidance.stage', 'guidance.stream', 'guidance.subjects', 'guidance.strengths', 'guidance.interests', 'guidance.budget'] : []),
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
    ...optionalGuidanceContext(dna),
    candidate_tracks: usesGuidance(dna) ? rankedCandidates(dna).slice(0, 3).map(({ career, score, reasons }) => ({
      id: career.id, title: career.title, description: career.description,
      required_skills: career.skills.slice(0, 8).map((name) => ({ name, target_proficiency: null, weight: 1 / Math.min(8, career.skills.length) })),
      ideal_for_interests: career.interests, core_outcomes: [career.project.deliverable],
      deterministic_score: score, deterministic_reasons: reasons.slice(0, 6),
    })) : CAREER_TRACKS.slice(0, 4).map(toTrackJson),
    discovery_preferences: {
      max_recommendations: 3,
      student_question: null,
    },
  };
}

export function buildSkillGapInput(dna: CareerDNA, snapshot = adaptCareerDNA(dna)) {
  const track = selectedEngineTrack(dna);
  return {
    engine: ENGINE_IDS.skillGap,
    career_dna: snapshot,
    ...optionalGuidanceContext(dna),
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
  const track = selectedEngineTrack(dna);
  const weeklyCapacity = snapshot.constraints.weekly_hours_override ??
    (snapshot.constraints.daily_study_hours === null ? null : snapshot.constraints.daily_study_hours * 5);
  return {
    engine: ENGINE_IDS.roadmap,
    career_dna: snapshot,
    ...optionalGuidanceContext(dna),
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
    skill_gap_summary: (skillGap?.gaps ?? []).filter((gap) => track.requiredSkills.some((skill) => skill.name === gap.skill_name)).slice(0, 8).map((gap) => ({
      skill: gap.skill_name,
      priority: ['critical', 'high', 'medium', 'low'].includes(gap.priority) ? gap.priority : 'medium',
      gap_reason: gap.rationale,
      estimated_hours: gap.estimated_hours ?? 0,
    })),
    learning_catalog: DEFAULT_LEARNING_MODULES.filter((module) => track.requiredSkills.some((skill) => skill.name === module.skillName)).slice(0, 12).map((module) => ({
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

export function toOpportunityInputRecord(opp: OpportunityItem): OpportunityInputRecord {
  const targetYears = opp.targetYears
    .map((yearLabel) => parseYearOfStudy(yearLabel))
    .filter((n): n is number => n !== null);
  const hardRequirements: OpportunityInputRecord['hard_requirements'] = [];
  if (targetYears.length > 0) {
    hardRequirements.push({
      field: 'academics.year_of_study',
      operator: 'contains',
      value: targetYears,
    });
  }
  if (opp.minCgpa !== undefined) {
    hardRequirements.push({
      field: 'academics.cgpa',
      operator: 'gte',
      value: opp.minCgpa,
    });
  }

  return {
    id: opp.id,
    title: opp.title,
    organization: opp.organization,
    category: opp.category,
    target_years: targetYears,
    min_cgpa: opp.minCgpa ?? null,
    relevant_skills: [...opp.relevantSkills],
    relevant_tracks: [...opp.relevantTracks],
    mode: opp.mode || null,
    location: opp.location ?? null,
    summary: opp.summary,
    cycle_note: opp.cycleNote || null,
    is_demo_sample: opp.isDemoSample,
    source_status: opp.isDemoSample ? 'illustrative_demo' : 'provided_unverified',
    verified_at: null,
    hard_requirements: hardRequirements,
  };
}

export function buildOpportunityMatcherInput(
  dna: CareerDNA,
  snapshot = adaptCareerDNA(dna),
  options?: { includeNonEligible?: boolean; maxResults?: number },
) {
  const records = getAllOpportunities(dna)
    .filter((opp) => !usesGuidance(dna) || opp.relevantTracks.includes(dna.targetTrackId) || (opp.relevantTracks.length === 0 && !opp.isDemoSample))
    .slice(0, 20).map(toOpportunityInputRecord);
  return {
    engine: ENGINE_IDS.opportunityMatcher,
    career_dna: snapshot,
    ...optionalGuidanceContext(dna),
    opportunities: records,
    matching_options: {
      max_results: Math.max(1, Math.min(10, options?.maxResults ?? Math.min(10, Math.max(1, records.length)))),
      include_non_eligible: options?.includeNonEligible ?? true,
      score_version: 'match-v1' as const,
    },
  };
}

export interface AgentAvailableEvidence {
  discovery_result?: CareerDiscoveryResult | null;
  gap_result?: SkillGapResult | null;
  roadmap_result?: AdaptiveRoadmapResult | null;
  opportunity_result?: OpportunityMatcherResult | null;
}

export function agentEvidenceRefs(dna: CareerDNA, snapshot: CareerDnaV1): string[] {
  return [...new Set([
    ...discoveryEvidencePaths(snapshot), ...evidenceReferenceIds(snapshot),
    ...(snapshot.constraints.daily_study_hours === null ? [] : ['constraints.daily_study_hours']),
    ...(usesGuidance(dna) ? guidanceEvidenceRefs(dna) : []),
    `track:${selectedEngineTrack(dna).id}`,
  ])];
}

export function buildCareerAgentInput(
  dna: CareerDNA,
  snapshot: CareerDnaV1,
  userMessage: string,
  recentContext: { role: 'user' | 'agent'; text: string }[],
  availableEvidence?: AgentAvailableEvidence,
) {
  const track = selectedEngineTrack(dna);
  return {
    engine: ENGINE_IDS.careerAgent,
    career_dna: snapshot,
    ...optionalGuidanceContext(dna),
    user_message: userMessage.trim().slice(0, 2000),
    recent_context: recentContext.slice(-8).map((turn) => ({
      role: turn.role,
      text: turn.text.slice(0, 1000),
    })),
    available_evidence: {
      discovery_result: availableEvidence?.discovery_result && validateCareerDiscoveryResult(availableEvidence.discovery_result, { allowedTrackIds: buildDiscoveryInput(dna, snapshot).candidate_tracks.map((item) => item.id), allowedEvidenceRefs: agentEvidenceRefs(dna, snapshot) }) ? availableEvidence.discovery_result : null,
      gap_result: availableEvidence?.gap_result && validateSkillGapResult(availableEvidence.gap_result, { expectedTargetId: track.id, allowedEvidenceRefs: evidenceReferenceIds(snapshot), requirements: track.requiredSkills.map((skill) => ({ name: skill.name, target: skill.targetProficiency, weight: skill.weight })) }) ? availableEvidence.gap_result : null,
      roadmap_result: availableEvidence?.roadmap_result && validateAdaptiveRoadmapResult(availableEvidence.roadmap_result, { trackId: track.id, allowedCatalogIds: buildRoadmapInput(dna, snapshot).learning_catalog.map((module) => module.id), allowedSkillNames: track.requiredSkills.map((skill) => skill.name), weeklyCapacity: snapshot.constraints.daily_study_hours === null ? null : snapshot.constraints.daily_study_hours * 5, targetDate: snapshot.constraints.target_date }) ? availableEvidence.roadmap_result : null,
      opportunity_result: availableEvidence?.opportunity_result && validateOpportunityMatcherResult(availableEvidence.opportunity_result, { snapshot, suppliedOpportunities: buildOpportunityMatcherInput(dna, snapshot).opportunities, maxResults: 10, includeNonEligible: true }) ? availableEvidence.opportunity_result : null,
      trusted_knowledge: [
        {
          id: `track:${track.id}`,
          text: `${track.title} practice skills: ${track.requiredSkills.map((s) => s.name).join(', ')}. Core outcomes: ${track.coreOutcomes.join('; ')}. Numerical targets, when supplied, are app practice heuristics, not admissions or professional thresholds.`,
          source_type: 'app_catalog' as const,
          as_of: snapshot.as_of,
        },
        ...(dna.customOpportunities && dna.customOpportunities.length > 0
          ? [
              {
                id: 'user:tracked_opportunities',
                text: `User has personally tracked opportunity record(s): ${dna.customOpportunities.slice(0, 5).map((o) => `${o.title} (${o.organization}${o.userDeadline ? `, user-supplied unverified deadline ${o.userDeadline}` : ''})`).join('; ')}.`,
                source_type: 'user_supplied' as const,
                as_of: snapshot.as_of,
              },
            ]
          : []),
      ],
    },
    agent_options: {
      max_actions: 3,
      answer_style: 'concise' as const,
      allow_profile_mutation: false as const,
    },
  };
}
