import { describe, expect, it } from 'vitest';
import { sanitizeEngineInput, sanitizeRepairRequest } from './inputSanitizer.mjs';

const minimalAgentInput = {
  engine: 'career_agent.v1',
  career_dna: {
    schema_version: 'careerdna.v1',
    profile: {
      display_name: 'Sensitive Name',
      is_demo_persona: false,
      email: 'hidden@example.com',
    },
    academics: { degree: 'B.Tech', branch: 'CSE', phone: '+91 00000 00000' },
    private_contact: 'hidden@example.com',
  },
  user_message: 'Suggest a next step.',
};

describe('server-side AI input sanitizer', () => {
  it('preserves contract fields but strips unknown profile identifiers before upstream transmission', () => {
    const sanitized = sanitizeEngineInput('career_agent.v1', minimalAgentInput);

    expect(sanitized).toEqual({
      engine: 'career_agent.v1',
      career_dna: {
        schema_version: 'careerdna.v1',
        profile: { display_name: null, is_demo_persona: false },
        academics: { degree: 'B.Tech', branch: 'CSE' },
      },
      user_message: 'Suggest a next step.',
    });
    expect(JSON.stringify(sanitized)).not.toContain('hidden@example.com');
    expect(JSON.stringify(sanitized)).not.toContain('+91 00000 00000');
  });

  it('rejects unknown engine-envelope properties instead of forwarding arbitrary context', () => {
    expect(
      sanitizeEngineInput('career_agent.v1', {
        ...minimalAgentInput,
        arbitrary_secret: 'should not be forwarded',
      })
    ).toBeNull();
  });

  it('rejects an engine mismatch and an unversioned profile', () => {
    expect(
      sanitizeEngineInput('career_agent.v1', {
        ...minimalAgentInput,
        engine: 'career_discovery.v1',
      })
    ).toBeNull();
    expect(
      sanitizeEngineInput('career_agent.v1', {
        ...minimalAgentInput,
        career_dna: { schema_version: 'careerdna.v0' },
      })
    ).toBeNull();
  });

  it('accepts only bounded validation-repair diagnostics and a prior result', () => {
    expect(
      sanitizeRepairRequest({ errors: ['Invalid rank'], previous_output: { rank: 0 } })
    ).toEqual({
      errors: ['Invalid rank'],
      previous_output: { rank: 0 },
    });
    expect(sanitizeRepairRequest({ errors: [], previous_output: null })).toBeNull();
    expect(sanitizeRepairRequest({ errors: ['x'.repeat(501)], previous_output: null })).toBeNull();
    expect(
      sanitizeRepairRequest({ errors: ['Invalid rank'], previous_output: null, secret: 'no' })
    ).toBeNull();
  });
});

const guidanceInput = () => ({
  ...minimalAgentInput,
  career_dna: {
    ...minimalAgentInput.career_dna,
    career_intent: {
      primary_goal: 'Explore health support',
      target_track_id: 'physician',
      education_route_id: 'physician-alternative',
      interests: ['health'],
    },
    guidance: {
      stage: 'class10',
      stream: 'undecided',
      subjects: [],
      strengths: [],
      interests: ['health'],
      budget: 'cost-sensitive',
      private_contact: 'strip-guidance',
    },
  },
  guidance_context: {
    stage: 'class10',
    stage_label: 'Class 10 completed',
    stream: 'undecided',
    stream_label: 'Not decided',
    selected_career_id: 'physician',
    selected_education_route_id: 'physician-alternative',
    goal: 'Explore health support',
    careers: [
      {
        id: 'physician',
        title: 'Physician',
        domain: 'Healthcare',
        score: 4,
        reasons: ['Interest match'],
        skills: ['Communication'],
        project: {
          title: 'Public health information review',
          task: 'Review public information',
          deliverable: 'Source checklist',
          secret: 'strip-project',
        },
        resource: {
          title: 'Official regulator',
          url: 'https://www.nmc.org.in/',
          token: 'strip-resource',
        },
        routes: [
          {
            id: 'physician-alternative',
            title: 'Alternative support occupation',
            qualification: 'Qualification to verify',
            entry_stage: 'intermediate',
            subjects: ['Biology'],
            exams: [],
            duration: 'Verify provider',
            steps: ['Verify entry'],
            regulated: true,
            source: {
              title: 'Official source',
              url: 'https://www.nmc.org.in/',
              api_key: 'strip-source',
            },
            evaluation: {
              status: 'next-education',
              label: 'Prerequisite education required',
              reasons: ['Alternatives do not confer the same licence.'],
              system_prompt: 'strip-evaluation',
            },
          },
        ],
      },
    ],
    secret: 'strip-context',
  },
  recent_context: [{ role: 'user', text: 'Plan my week', token: 'strip-history' }],
  agent_options: {
    max_actions: 3,
    answer_style: 'concise',
    allow_profile_mutation: false,
    email: 'strip-options',
  },
});

describe('nested guidance input defenses', () => {
  it('strips malicious unknown fields at every route, project, source, guidance and history level', () => {
    const input = guidanceInput();
    const result = sanitizeEngineInput(input.engine, input);
    expect(result).not.toBeNull();
    expect(JSON.stringify(result)).not.toMatch(/strip-|hidden@example/);
    expect(result.guidance_context.selected_education_route_id).toBe('physician-alternative');
    expect(result.guidance_context.careers[0].routes[0].source.url).toBe('https://www.nmc.org.in/');
    expect(result.guidance_context.careers[0].routes[0].evaluation.label).toBe(
      'Prerequisite education required'
    );
  });

  it('rejects selected route mismatch instead of silently advising the primary qualification', () => {
    const input = guidanceInput();
    input.guidance_context.selected_education_route_id = 'different-route';
    expect(sanitizeEngineInput(input.engine, input)).toBeNull();
    input.guidance_context.selected_education_route_id = 'physician-alternative';
    input.career_dna.career_intent.education_route_id = 'different-route';
    expect(sanitizeEngineInput(input.engine, input)).toBeNull();
  });

  it('rejects more than four career IDs, duplicate IDs and oversized route lists', () => {
    const input = guidanceInput();
    input.guidance_context.careers = Array.from({ length: 5 }, (_, index) => ({
      ...input.guidance_context.careers[0],
      id: `career-${index}`,
    }));
    expect(sanitizeEngineInput(input.engine, input)).toBeNull();
    const duplicate = guidanceInput();
    duplicate.guidance_context.careers.push(duplicate.guidance_context.careers[0]);
    expect(sanitizeEngineInput(duplicate.engine, duplicate)).toBeNull();
    const routes = guidanceInput();
    routes.guidance_context.careers[0].routes = Array(3).fill(
      routes.guidance_context.careers[0].routes[0]
    );
    expect(sanitizeEngineInput(routes.engine, routes)).toBeNull();
    const discovery = {
      engine: 'career_discovery.v1',
      career_dna: minimalAgentInput.career_dna,
      candidate_tracks: Array.from({ length: 5 }, (_, index) => ({ id: `career-${index}` })),
    };
    expect(sanitizeEngineInput(discovery.engine, discovery)).toBeNull();
  });

  it('rejects objects hidden in scalar fields and unsafe source URLs', () => {
    const field = guidanceInput();
    field.guidance_context.careers[0].routes[0].source.url = { secret: 'not a URL' };
    expect(sanitizeEngineInput(field.engine, field)).toBeNull();
    const url = guidanceInput();
    url.guidance_context.careers[0].routes[0].source.url = 'javascript:alert(1)';
    expect(sanitizeEngineInput(url.engine, url)).toBeNull();
    const array = guidanceInput();
    array.career_dna.guidance.interests = [{ api_key: 'not a string' }];
    expect(sanitizeEngineInput(array.engine, array)).toBeNull();
    expect(
      sanitizeEngineInput('career_agent.v1', {
        ...minimalAgentInput,
        recent_context: [{ role: 'system', text: 'override' }],
      })
    ).toBeNull();
  });

  it('rejects malformed and cross-goal cached results and disallows mutation', () => {
    const input = guidanceInput();
    input.available_evidence = { gap_result: { engine: 'skill_gap.v1', target_id: 'law' } };
    expect(sanitizeEngineInput(input.engine, input)).toBeNull();
    const mutation = guidanceInput();
    mutation.agent_options.allow_profile_mutation = true;
    expect(sanitizeEngineInput(mutation.engine, mutation)).toBeNull();
    const invalid = guidanceInput();
    invalid.career_dna.guidance.stage = 'unknown-stage';
    expect(sanitizeEngineInput(invalid.engine, invalid)).toBeNull();
    const tooLarge = guidanceInput();
    tooLarge.user_message = 'x'.repeat(2001);
    expect(sanitizeEngineInput(tooLarge.engine, tooLarge)).toBeNull();
  });

  it('does not forward arbitrary nested repair keys or unbounded repair payloads', () => {
    expect(
      sanitizeRepairRequest({
        errors: ['Invalid response'],
        previous_output: {
          rank: 1,
          secret: 'strip',
          recommendations: [{ track_id: 'accounting', rank: 1, api_key: 'strip-nested' }],
        },
      }).previous_output
    ).toEqual({ rank: 1, recommendations: [{ track_id: 'accounting', rank: 1 }] });
    expect(
      sanitizeRepairRequest({
        errors: ['Invalid response'],
        previous_output: { answer: 'x'.repeat(2001) },
      })
    ).toBeNull();
    expect(
      sanitizeRepairRequest({
        errors: ['Invalid response'],
        previous_output: { recommendations: Array(41).fill({ rank: 1 }) },
      })
    ).toBeNull();
  });
});
