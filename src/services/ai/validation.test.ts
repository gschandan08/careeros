import { afterEach, describe, expect, it, vi } from 'vitest';
import { ARJUN_DEMO_PERSONA, CAREER_TRACKS, DEFAULT_LEARNING_MODULES } from '../../data/demoPersona';
import { adaptCareerDNA } from './careerDnaAdapter';
import { analyzeSkillGaps, architectRoadmap, discoverCareers } from './engines';
import {
  isCareerDnaV1,
  validateAdaptiveRoadmapResult,
  validateCareerDiscoveryResult,
  validateSkillGapResult,
} from './validation';

const allowedRefs = ['skills[sk-python]', 'projects[proj-cli-expense]'];
const skillNames = CAREER_TRACKS[0].requiredSkills.map((skill) => skill.name);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Career DNA adapter', () => {
  it('produces the shared schema while keeping the existing target ID and avoiding display-name disclosure', () => {
    const snapshot = adaptCareerDNA(ARJUN_DEMO_PERSONA);
    expect(isCareerDnaV1(snapshot)).toBe(true);
    expect(snapshot.schema_version).toBe('careerdna.v1');
    expect(snapshot.profile.display_name).toBeNull();
    expect(snapshot.career_intent.target_track_id).toBe('backend-engineering');
    expect(snapshot.skills.every((skill) => skill.evidence_basis === 'self_reported')).toBe(true);
  });

  it('preserves unknown targets as null and records their missing source path', () => {
    const snapshot = adaptCareerDNA({ ...ARJUN_DEMO_PERSONA, targetTrackId: 'unknown-track' });
    expect(snapshot.career_intent.target_track_id).toBeNull();
    expect(snapshot.source_missing_fields).toContain('career_intent.target_track_id');
    expect(isCareerDnaV1(snapshot)).toBe(true);
  });
});

describe('strict engine response validation', () => {
  it('accepts only supplied discovery track IDs and evidence references', () => {
    const valid = {
      engine: 'career_discovery.v1', status: 'ok', profile_completeness: 50,
      recommendations: [{
        track_id: 'backend-engineering', rank: 1, fit_score: 70, confidence: 'medium', fit_summary: 'Evidence-backed.',
        strengths: ['Goal stated'], unknowns: ['Assessment missing'], experiment: 'Build a small API.', evidence_refs: ['career_intent.primary_goal'],
      }], clarifying_questions: [], summary: 'Shortlist.',
    };
    expect(validateCareerDiscoveryResult(valid, {
      allowedTrackIds: CAREER_TRACKS.map((track) => track.id),
      allowedEvidenceRefs: ['career_intent.primary_goal'],
    })).toBe(true);
    const forged = structuredClone(valid);
    forged.recommendations[0].track_id = 'invented-track';
    expect(validateCareerDiscoveryResult(forged, {
      allowedTrackIds: CAREER_TRACKS.map((track) => track.id),
      allowedEvidenceRefs: ['career_intent.primary_goal'],
    })).toBe(false);
  });

  it('rejects fabricated skill-gap evidence and incorrect gap arithmetic', () => {
    const valid = {
      engine: 'skill_gap.v1', target_id: 'backend-engineering', overall_status: 'partial_data', coverage_percent: null,
      gaps: CAREER_TRACKS[0].requiredSkills.map((requirement, index) => ({
        skill_name: requirement.name,
        evidence_status: index === 0 ? 'known' : 'unknown',
        current_proficiency: index === 0 ? 38 : null,
        target_proficiency: requirement.targetProficiency,
        gap_points: index === 0 ? 37 : null,
        priority: 'critical',
        rationale: index === 0 ? 'Self-reported value.' : 'No current record.',
        evidence_refs: index === 0 ? ['skills[sk-python]'] : [],
        recommended_action: 'Build a testable artifact.', estimated_hours: null, confidence: 'low',
      })),
      top_priorities: ['Python'], caveats: ['Self-report only.'],
    };
    const options = {
      expectedTargetId: 'backend-engineering',
      allowedEvidenceRefs: allowedRefs,
      requirements: [{ name: 'Python', target: 75, weight: 0.25 }, ...CAREER_TRACKS[0].requiredSkills.slice(1).map((item) => ({ name: item.name, target: item.targetProficiency, weight: item.weight }))],
    };
    expect(validateSkillGapResult(valid, options)).toBe(true);
    const wrongArithmetic = structuredClone(valid);
    wrongArithmetic.gaps[0].gap_points = 99;
    expect(validateSkillGapResult(wrongArithmetic, options)).toBe(false);
    const fakeEvidence = structuredClone(valid);
    fakeEvidence.gaps[0].evidence_refs = ['skills[not-in-profile]'];
    expect(validateSkillGapResult(fakeEvidence, options)).toBe(false);
  });

  it('checks roadmap week ordering, catalog IDs, budget capacity, and hour totals', () => {
    const valid = {
      engine: 'roadmap_architect.v1', status: 'ok', track_id: 'backend-engineering',
      planning_assumptions: ['10 hours per week.', 'A 15% review and debugging buffer is included in the estimated total.'], estimated_total_hours: 23, estimated_duration_weeks: 5,
      date_feasibility: 'no_target_date',
      milestones: [
        { id: 'm1', phase: 'Foundation', title: 'Python', description: 'Practice.', target_week_start: 1, target_week_end: 2, estimated_hours: 18, linked_skills: ['Python'], completion_check: 'Tests pass.', next_action: 'Create repo.', status: 'pending', catalog_refs: ['lm-python-backend'] },
        { id: 'm2', phase: 'Foundation', title: 'Git', description: 'Practice.', target_week_start: 3, target_week_end: 3, estimated_hours: 2, linked_skills: ['Git & Linux'], completion_check: 'Branch merged.', next_action: 'Create branch.', status: 'pending', catalog_refs: [] },
        { id: 'm3', phase: 'Core Engineering', title: 'SQL', description: 'Practice.', target_week_start: 4, target_week_end: 4, estimated_hours: 2, linked_skills: ['SQL & Databases'], completion_check: 'Join works.', next_action: 'Create tables.', status: 'pending', catalog_refs: [] },
        { id: 'm4', phase: 'Projects & Proof', title: 'API', description: 'Practice.', target_week_start: 5, target_week_end: 5, estimated_hours: 1, linked_skills: ['REST APIs (FastAPI / Node)'], completion_check: 'Tests pass.', next_action: 'Write endpoint.', status: 'pending', catalog_refs: [] },
      ],
      tradeoffs: [], first_week_plan: [{ session: 1, hours: 8, task: 'Write tests.', done_when: 'Tests pass.' }],
    };
    const options = {
      trackId: 'backend-engineering', allowedCatalogIds: DEFAULT_LEARNING_MODULES.map((module) => module.id),
      allowedSkillNames: skillNames, weeklyCapacity: 10, targetDate: null,
    };
    expect(validateAdaptiveRoadmapResult(valid, options)).toBe(true);
    const badSum = structuredClone(valid);
    badSum.estimated_total_hours = 50;
    expect(validateAdaptiveRoadmapResult(badSum, options)).toBe(false);
    const badRef = structuredClone(valid);
    badRef.milestones[0].catalog_refs = ['invented-module'];
    expect(validateAdaptiveRoadmapResult(badRef, options)).toBe(false);
  });
});

describe('deterministic fallbacks', () => {
  it('returns a Gemini response only when it passes the client-side validator', async () => {
    const valid = {
      engine: 'career_discovery.v1', status: 'ok', profile_completeness: 50,
      recommendations: [{
        track_id: 'backend-engineering', rank: 1, fit_score: 70, confidence: 'medium', fit_summary: 'Based on the stated goal.',
        strengths: ['Goal stated'], unknowns: ['Assessment missing'], experiment: 'Build a small API.', evidence_refs: ['career_intent.primary_goal'],
      }], clarifying_questions: [], summary: 'Shortlist.',
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: valid }) }));
    const result = await discoverCareers(ARJUN_DEMO_PERSONA);
    expect(result.source).toBe('gemini');
    expect(result.data.recommendations[0].track_id).toBe('backend-engineering');
  });

  it('repairs an invalid response once and falls back if the repair is still invalid', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { engine: 'career_discovery.v1', recommendations: [] } }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { engine: 'career_discovery.v1', recommendations: [] } }) });
    vi.stubGlobal('fetch', fetchMock);
    const result = await discoverCareers(ARJUN_DEMO_PERSONA);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.source).toBe('fallback');
    expect(result.message).toContain('failed validation');
  });

  it('returns unknown rather than zero for an unrecorded skill when the proxy is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const result = await analyzeSkillGaps(ARJUN_DEMO_PERSONA);
    expect(result.source).toBe('fallback');
    const sql = result.data.gaps.find((gap) => gap.skill_name === 'SQL & Databases');
    expect(sql?.current_proficiency).toBeNull();
    expect(sql?.gap_points).toBeNull();
  });

  it('returns only one of the existing four tracks from discovery fallback', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const result = await discoverCareers(ARJUN_DEMO_PERSONA);
    expect(result.source).toBe('fallback');
    expect(result.data.recommendations.every((item) => CAREER_TRACKS.some((track) => track.id === item.track_id))).toBe(true);
    expect(result.data.recommendations.length).toBeLessThanOrEqual(3);
  });

  it('generates a sequential, capacity-bounded roadmap fallback without replacing saved progress', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const before = ARJUN_DEMO_PERSONA.milestones.map((milestone) => milestone.status);
    const result = await architectRoadmap(ARJUN_DEMO_PERSONA);
    expect(result.source).toBe('fallback');
    expect(validateAdaptiveRoadmapResult(result.data, {
      trackId: 'backend-engineering',
      allowedCatalogIds: DEFAULT_LEARNING_MODULES.map((module) => module.id),
      allowedSkillNames: skillNames,
      weeklyCapacity: 10,
      targetDate: null,
    })).toBe(true);
    expect(result.data.milestones[0].status).toBe('in_progress');
    expect(ARJUN_DEMO_PERSONA.milestones.map((milestone) => milestone.status)).toEqual(before);
    expect(result.data.planning_assumptions.some((item) => item.includes('15%') && item.includes('included'))).toBe(true);
  });

  it('does not invent weekly capacity when study time is missing or invalid', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const result = await architectRoadmap({ ...ARJUN_DEMO_PERSONA, dailyStudyHours: Number.NaN });
    expect(result.source).toBe('fallback');
    expect(result.data.status).toBe('needs_more_data');
    expect(result.data.estimated_duration_weeks).toBeNull();
    expect(result.data.milestones).toHaveLength(0);
  });
});
