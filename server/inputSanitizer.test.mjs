import { describe, expect, it } from 'vitest';
import { sanitizeEngineInput, sanitizeRepairRequest } from './inputSanitizer.mjs';

const minimalAgentInput = {
  engine: 'career_agent.v1',
  career_dna: {
    schema_version: 'careerdna.v1',
    profile: { display_name: 'Sensitive Name', is_demo_persona: false, email: 'hidden@example.com' },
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
    expect(sanitizeEngineInput('career_agent.v1', {
      ...minimalAgentInput,
      arbitrary_secret: 'should not be forwarded',
    })).toBeNull();
  });

  it('rejects an engine mismatch and an unversioned profile', () => {
    expect(sanitizeEngineInput('career_agent.v1', {
      ...minimalAgentInput,
      engine: 'career_discovery.v1',
    })).toBeNull();
    expect(sanitizeEngineInput('career_agent.v1', {
      ...minimalAgentInput,
      career_dna: { schema_version: 'careerdna.v0' },
    })).toBeNull();
  });

  it('accepts only bounded validation-repair diagnostics and a prior result', () => {
    expect(sanitizeRepairRequest({ errors: ['Invalid rank'], previous_output: { rank: 0 } })).toEqual({
      errors: ['Invalid rank'],
      previous_output: { rank: 0 },
    });
    expect(sanitizeRepairRequest({ errors: [], previous_output: null })).toBeNull();
    expect(sanitizeRepairRequest({ errors: ['x'.repeat(501)], previous_output: null })).toBeNull();
    expect(sanitizeRepairRequest({ errors: ['Invalid rank'], previous_output: null, secret: 'no' })).toBeNull();
  });
});
