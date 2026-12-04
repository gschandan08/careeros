import { createBlankCareerDNA } from '../../data/demoPersona';
import { computeOpportunityMatches } from '../../utils/careerCalculations';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ARJUN_DEMO_PERSONA } from '../../data/demoPersona';
import { CATALOG, findCareer } from '../../guidance/catalog';
import { evaluateRoute, rankCareers } from '../../guidance/engine';
import type { GuidanceProfile } from '../../guidance/types';
import type { CareerDNA } from '../../types/career';
// @ts-expect-error The proxy is plain Node ESM; this test intentionally checks its runtime contract.
import { sanitizeEngineInput } from '../../../server/inputSanitizer.mjs';
import { adaptCareerDNA } from './careerDnaAdapter';
import {
  agentEvidenceRefs,
  buildCareerAgentInput,
  buildDiscoveryInput,
  buildOpportunityMatcherInput,
  buildRoadmapInput,
  buildSkillGapInput,
} from './catalogs';
import { analyzeSkillGaps, architectRoadmap, askCareerAgent, discoverCareers } from './engines';
import { guidanceContext, guidanceEvidenceRefs, rankedCandidates } from './guidanceContext';
import {
  guidanceAgentFallback,
  guidanceDiscoveryFallback,
  guidanceRoadmapFallback,
} from './guidanceFallbacks';
import {
  validateAdaptiveRoadmapResult,
  validateCareerAgentResult,
  validateCareerDiscoveryResult,
  validateCareerDnaV1,
  validateGuidanceGrounding,
  validateSkillGapResult,
} from './validation';

function persona(
  id = 'accounting',
  stage: GuidanceProfile['stage'] = 'intermediate',
  stream: GuidanceProfile['stream'] = 'commerce'
): CareerDNA {
  const career = findCareer(id)!;
  return {
    ...ARJUN_DEMO_PERSONA,
    isDemoPersona: false,
    name: 'Test learner',
    targetTrackId: id,
    primaryGoal: `Explore ${career.title}`,
    dailyStudyHours: 1,
    academic: { degree: 'Intermediate', branch: stream, year: '', cgpa: 0, institution: '' },
    skills: [],
    projects: [],
    achievements: [],
    milestones: [],
    learningModules: [],
    personalDetails: {},
    interests: [...career.interests],
    guidance: {
      stage,
      stream,
      subjects: [...career.subjects],
      strengths: [...career.strengths],
      interests: [...career.interests],
      budget: 'cost-sensitive',
      maxYears: 4,
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('stream-independent AI guidance', () => {
  it.each([
    ['physician', 'intermediate', 'pcb'],
    ['accounting', 'intermediate', 'commerce'],
    ['law', 'ug', 'humanities'],
    ['design', 'intermediate', 'arts'],
    ['teaching', 'pg', 'hec'],
  ] as const)(
    'provides grounded offline discovery, skills and projects for %s',
    async (id, stage, stream) => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
      const dna = persona(id, stage, stream);
      const career = findCareer(id)!;
      const discovery = await discoverCareers(dna);
      expect(discovery.source).toBe('fallback');
      expect(discovery.data.recommendations.some((item) => item.track_id === id)).toBe(true);
      expect(discovery.data.recommendations.map((item) => item.track_id)).toEqual(
        rankCareers(dna.guidance!)
          .slice(0, 3)
          .map((item) => item.career.id)
      );
      const gaps = await analyzeSkillGaps(dna);
      expect(gaps.data.target_id).toBe(id);
      expect(
        gaps.data.gaps.every(
          (item) =>
            career.skills.includes(item.skill_name) &&
            item.target_proficiency === null &&
            item.gap_points === null
        )
      ).toBe(true);
      const agent = await askCareerAgent(dna, 'Suggest a portfolio project');
      expect(agent.source).toBe('fallback');
      expect(agent.data.answer).toContain(career.project.title);
      expect(agent.data.answer).not.toContain('SQL & Databases');
      expect(
        validateCareerAgentResult(agent.data, {
          allowedEvidenceRefs: agentEvidenceRefs(dna, adaptCareerDNA(dna)),
          requireEvidence: true,
        })
      ).toBe(true);
      const input = buildSkillGapInput(dna);
      expect(
        validateSkillGapResult(gaps.data, {
          expectedTargetId: id,
          allowedEvidenceRefs: [],
          requirements: input.target.requirements.map((item) => ({
            name: item.skill_name,
            target: item.minimum_proficiency,
            weight: item.weight,
          })),
        })
      ).toBe(true);
    }
  );

  it('keeps Class 10 undecided learners exploring with diverse hypotheses, never a hidden backend target', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const dna: CareerDNA = {
      ...persona(),
      targetTrackId: 'exploring',
      primaryGoal: '',
      interests: [],
      guidance: {
        stage: 'class10',
        stream: 'undecided',
        subjects: [],
        interests: [],
        strengths: [],
        budget: 'unspecified',
      },
    };
    const result = await discoverCareers(dna);
    expect(result.data.status).toBe('needs_more_data');
    expect(
      new Set(result.data.recommendations.map((item) => findCareer(item.track_id)!.domain)).size
    ).toBeGreaterThan(1);
    const gaps = await analyzeSkillGaps(dna);
    expect(gaps.data.target_id).toBe('exploring');
    expect(gaps.data.gaps).toHaveLength(0);
    const roadmap = await architectRoadmap(dna);
    expect(roadmap.data.track_id).toBe('exploring');
    expect(roadmap.data.milestones).toHaveLength(0);
    const agent = await askCareerAgent(dna, 'I am confused; help me choose');
    expect(agent.data.answer).toContain('no career has been selected');
    expect(agent.data.answer).not.toMatch(/APIs|SQL|backend/i);
    expect(dna.targetTrackId).toBe('exploring');
  });

  it('preserves an explicitly selected alternative in every context and weekly/roadmap fallback', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const career = findCareer('physician')!;
    const route = career.routes[1];
    const dna: CareerDNA = {
      ...persona('physician', 'class10', 'undecided'),
      educationRouteId: route.id,
    };
    const snapshot = adaptCareerDNA(dna);
    expect(snapshot.career_intent.education_route_id).toBe(route.id);
    const context = guidanceContext(dna);
    expect(context.selected_education_route_id).toBe(route.id);
    expect(context.careers.find((item) => item.id === career.id)!.routes[0].evaluation).toEqual(
      evaluateRoute(dna.guidance!, route)
    );
    for (const input of [
      buildDiscoveryInput(dna),
      buildRoadmapInput(dna),
      buildCareerAgentInput(dna, snapshot, 'Plan my week', []),
    ]) {
      expect(input.guidance_context!.selected_education_route_id).toBe(route.id);
      const sanitized = sanitizeEngineInput(input.engine, input);
      expect(sanitized).not.toBeNull();
      expect(sanitized!.guidance_context.selected_education_route_id).toBe(route.id);
    }
    const agent = await askCareerAgent(dna, 'Plan my week');
    expect(agent.data.answer).toContain(route.title);
    expect(agent.data.answer).toContain('Alternatives do not confer equivalent');
    expect(agent.data.evidence_refs).toContain(`routes[${route.id}]`);
    const roadmap = await architectRoadmap(dna);
    expect(roadmap.data.milestones[0].title).toContain(route.title);
    expect(roadmap.data.planning_assumptions.join(' ')).toContain(route.source.url);
    expect(roadmap.data.first_week_plan[0].task).toContain(route.title);
    expect(roadmap.data.milestones.every((item) => item.id.includes(route.id))).toBe(true);
    expect(
      roadmap.data.first_week_plan.reduce((sum, item) => sum + item.hours, 0)
    ).toBeLessThanOrEqual(5);
    expect(validateGuidanceGrounding(roadmap.data, context, 'roadmap')).toBe(true);
  });

  it('carries a selected third route through the small context rather than truncating it away', () => {
    const career = findCareer('accounting')!;
    const dna = { ...persona(), educationRouteId: career.routes[2].id };
    expect(
      guidanceContext(dna)
        .careers.find((item) => item.id === career.id)!
        .routes.map((route) => route.id)
    ).toContain(career.routes[2].id);
    expect(sanitizeEngineInput('roadmap_architect.v1', buildRoadmapInput(dna))).not.toBeNull();
  });

  it('bounds career IDs and route context even as the central catalog grows', () => {
    const dna = persona();
    expect(CATALOG.length).toBeGreaterThan(4);
    expect(rankedCandidates(dna)).toHaveLength(4);
    const input = buildDiscoveryInput(dna);
    expect(input.candidate_tracks.length).toBeLessThanOrEqual(4);
    expect(input.guidance_context!.careers.length).toBeLessThanOrEqual(4);
    expect(input.guidance_context!.careers.every((career) => career.routes.length <= 2)).toBe(true);
    expect(
      sanitizeEngineInput(input.engine, {
        ...input,
        candidate_tracks: [...input.candidate_tracks, ...input.candidate_tracks],
      })
    ).toBeNull();
    expect(JSON.stringify(input).length).toBeLessThan(60000);
  });

  it('preserves the ranked top three and a low-ranked explicit goal across all five builders and the proxy', () => {
    const dna = persona();
    const ranked = rankCareers(dna.guidance!);
    const lowRanked = ranked[ranked.length - 1].career;
    dna.targetTrackId = lowRanked.id;
    dna.educationRouteId = lowRanked.routes[1].id;
    const expectedTopThree = ranked.slice(0, 3).map((item) => item.career.id);
    expect(expectedTopThree).not.toContain(lowRanked.id);
    const snapshot = adaptCareerDNA(dna);
    const discoveryInput = buildDiscoveryInput(dna, snapshot);
    expect(discoveryInput.candidate_tracks.map((item) => item.id)).toEqual(expectedTopThree);
    for (const input of [
      discoveryInput,
      buildSkillGapInput(dna, snapshot),
      buildRoadmapInput(dna, snapshot),
      buildOpportunityMatcherInput(dna, snapshot),
      buildCareerAgentInput(dna, snapshot, 'Plan my week', []),
    ]) {
      const context = input.guidance_context!;
      expect(context.careers.map((item) => item.id)).toEqual([...expectedTopThree, lowRanked.id]);
      expect(context.selected_education_route_id).toBe(dna.educationRouteId);
      expect(context.weekly_actions.reduce((sum, item) => sum + item.hours, 0)).toBeLessThanOrEqual(
        context.weekly_hours!
      );
      expect(sanitizeEngineInput(input.engine, input)).not.toBeNull();
    }
    expect(guidanceDiscoveryFallback(dna).recommendations.map((item) => item.track_id)).toEqual(
      expectedTopThree
    );
  });

  it('rejects AI ranking/score drift and out-of-shortlist careers after one repair', async () => {
    const dna = persona();
    const fallback = guidanceDiscoveryFallback(dna);
    const ranking = rankedCandidates(dna).map((item) => ({
      id: item.career.id,
      score: item.score,
    }));
    const options = {
      allowedTrackIds: buildDiscoveryInput(dna).candidate_tracks.map((item) => item.id),
      allowedEvidenceRefs: guidanceEvidenceRefs(dna),
      expectedRanking: ranking,
    };
    expect(validateCareerDiscoveryResult(fallback, options)).toBe(true);
    const reordered = structuredClone(fallback);
    [reordered.recommendations[0].track_id, reordered.recommendations[1].track_id] = [
      reordered.recommendations[1].track_id,
      reordered.recommendations[0].track_id,
    ];
    expect(validateCareerDiscoveryResult(reordered, options)).toBe(false);
    const drift = structuredClone(fallback);
    drift.recommendations[0].fit_score += 1;
    expect(validateCareerDiscoveryResult(drift, options)).toBe(false);
    const outside = CATALOG.find((career) => !options.allowedTrackIds.includes(career.id))!;
    drift.recommendations[0].track_id = outside.id;
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: drift }) });
    vi.stubGlobal('fetch', fetchMock);
    expect((await discoverCareers(dna)).source).toBe('fallback');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not forward mismatched or malformed cached evidence', () => {
    const dna = persona();
    const other = persona('law');
    const input = buildCareerAgentInput(dna, adaptCareerDNA(dna), 'Next steps', [], {
      discovery_result: {
        ...guidanceDiscoveryFallback(dna),
        recommendations: [
          { ...guidanceDiscoveryFallback(dna).recommendations[0], secret: 'injected' },
        ],
      } as never,
      gap_result: { engine: 'skill_gap.v1', target_id: 'law' } as never,
      roadmap_result: guidanceRoadmapFallback(other),
    });
    expect(input.available_evidence.discovery_result).toBeNull();
    expect(input.available_evidence.gap_result).toBeNull();
    expect(input.available_evidence.roadmap_result).toBeNull();
  });

  it('rejects invented source links, dates, eligibility guarantees and missing selected-route citations', () => {
    const dna = persona();
    const context = guidanceContext(dna);
    const result = guidanceAgentFallback(dna, 'Plan my week');
    const allowed = agentEvidenceRefs(dna, adaptCareerDNA(dna));
    expect(validateGuidanceGrounding(result, context, 'agent')).toBe(true);
    expect(
      validateGuidanceGrounding(
        { ...result, answer: 'You are eligible and will be hired.' },
        context,
        'agent'
      )
    ).toBe(false);
    expect(
      validateGuidanceGrounding({ ...result, answer: 'Apply on 2030-01-05' }, context, 'agent')
    ).toBe(false);
    expect(
      validateGuidanceGrounding(
        { ...result, answer: 'Apply at https://unverified.example/apply' },
        context,
        'agent'
      )
    ).toBe(false);
    expect(
      validateCareerAgentResult(
        { ...result, evidence_refs: ['catalog[invented]'] },
        { allowedEvidenceRefs: allowed }
      )
    ).toBe(false);
    expect(
      validateCareerAgentResult(
        { ...result, evidence_refs: ['guidance.stage'] },
        {
          allowedEvidenceRefs: allowed,
          requiredEvidenceRefs: [`routes[${context.selected_education_route_id}]`],
        }
      )
    ).toBe(false);
  });

  it('accepts grounded nontechnical AI output but rejects altered weekly workloads and fabricated experiments', async () => {
    const dna = persona();
    const discovery = guidanceDiscoveryFallback(dna);
    const agent = guidanceAgentFallback(dna, 'Plan my week');
    const context = guidanceContext(dna);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: discovery }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: agent }) });
    vi.stubGlobal('fetch', fetchMock);
    expect((await discoverCareers(dna)).source).toBe('ai');
    expect((await askCareerAgent(dna, 'Plan my week')).source).toBe('ai');
    expect(
      validateGuidanceGrounding(
        {
          ...agent,
          answer: agent.answer.replace(`${context.weekly_actions[0].hours} hours:`, '100 hours:'),
        },
        context,
        'agent'
      )
    ).toBe(false);
    const unsafe = structuredClone(discovery);
    unsafe.recommendations[0].experiment = 'Invent an unsupervised professional service';
    expect(validateGuidanceGrounding(unsafe, context, 'discovery')).toBe(false);
    const input = buildCareerAgentInput(dna, adaptCareerDNA(dna), 'Plan my week', []);
    input.guidance_context!.weekly_actions[0].hours = 100;
    expect(sanitizeEngineInput(input.engine, input)).toBeNull();
  });

  it('does not schedule absent capacity or silently mutate saved progress', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const dna = persona();
    const before = JSON.stringify(dna);
    const input = buildRoadmapInput(dna);
    const result = await architectRoadmap(dna);
    expect(
      validateAdaptiveRoadmapResult(result.data, {
        trackId: dna.targetTrackId,
        allowedCatalogIds: input.learning_catalog.map((item) => item.id),
        allowedSkillNames: input.selected_track.required_skills.map((item) => item.name),
        weeklyCapacity: 5,
        targetDate: null,
      })
    ).toBe(true);
    expect(JSON.stringify(dna)).toBe(before);
    const missing = { ...dna, dailyStudyHours: Number.NaN };
    expect((await architectRoadmap(missing)).data.milestones).toHaveLength(0);
    expect((await askCareerAgent(missing, 'Plan my week')).data.answer).toContain(
      'will not invent'
    );
  });

  it('reads legacy v1 snapshots and strips unknown nested guidance identifiers', () => {
    const legacy = adaptCareerDNA(ARJUN_DEMO_PERSONA);
    expect(validateCareerDnaV1(legacy)).toEqual([]);
    const dna = persona();
    dna.guidance = { ...dna.guidance!, private_contact: 'hidden@example.invalid' } as never;
    const snapshot = adaptCareerDNA(dna);
    expect(JSON.stringify(snapshot)).not.toContain('hidden@example.invalid');
    expect(validateCareerDnaV1(snapshot)).toEqual([]);
    expect(
      validateCareerDnaV1({ ...snapshot, guidance: { ...snapshot.guidance, stage: 'invented' } })
    ).toContain('guidance is invalid');
  });
});

it('does not convert missing CGPA or unrecorded posting requirements into eligibility evidence', () => {
  const dna = createBlankCareerDNA();
  dna.customOpportunities = [
    {
      id: 'own-internship',
      title: 'Personal posting',
      organization: 'User supplied',
      category: 'Internship',
      targetYears: [],
      minCgpa: 7,
      relevantSkills: [],
      relevantTracks: [],
      mode: 'remote',
      summary: 'User-entered test record.',
      cycleNote: '',
      isDemoSample: false,
    },
  ];
  const snapshot = adaptCareerDNA(dna);
  expect(snapshot.academics.cgpa).toBeNull();
  const [match] = computeOpportunityMatches(dna);
  expect(match.reasons.join(' ')).toContain('No year requirement recorded');
  expect(match.gaps.join(' ')).toContain('CGPA is not recorded');
  expect(match.gaps.join(' ')).not.toContain('currently 0');
});
