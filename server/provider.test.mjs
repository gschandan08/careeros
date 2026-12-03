import { describe, expect, it, vi } from 'vitest';
import { createAiProvider } from './provider.mjs';

const validAgentResult = {
  engine: 'career_agent.v1',
  intent: 'general_career_question',
  answer: 'Use the saved Career DNA to choose a small next step.',
  confidence: 'medium',
  evidence_refs: ['career_intent.target_track_id'],
  uncertainties: [],
  clarifying_questions: [],
  suggested_actions: [],
  safety_flags: ['none'],
};

describe('OpenAI-compatible provider adapter', () => {
  it('sends server auth and a strict engine JSON schema with bounded output tokens', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify(validAgentResult) } }],
    }), { status: 200, headers: { 'content-type': 'application/json' } }));
    const provider = createAiProvider({
      apiKey: 'server-only-test-key',
      model: 'gpt-6-luna',
      baseUrl: 'https://api.openai.com/v1/',
      fetchImpl,
    });

    const output = await provider.generate('career_agent.v1', { engine: 'career_agent.v1' });
    const [url, options] = fetchImpl.mock.calls[0];
    const requestBody = JSON.parse(options.body);

    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(options.headers.authorization).toBe('Bearer server-only-test-key');
    expect(requestBody.model).toBe('gpt-6-luna');
    expect(requestBody.response_format.json_schema.strict).toBe(true);
    expect(requestBody.response_format.json_schema.schema).toHaveProperty('properties.answer');
    expect(requestBody.max_completion_tokens).toBe(1200);
    expect(requestBody.store).toBe(false);
    expect(output).toEqual(validAgentResult);
  });

  it('supports configurable OpenAI-compatible endpoints without changing engine contracts', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify(validAgentResult) } }],
    }), { status: 200, headers: { 'content-type': 'application/json' } }));
    const provider = createAiProvider({
      apiKey: 'test-key',
      model: 'custom-model',
      baseUrl: 'https://provider.example/v1',
      fetchImpl,
    });

    await provider.generate('career_agent.v1', { engine: 'career_agent.v1' });

    expect(provider.provider).toBe('OpenAI-compatible');
    expect(fetchImpl.mock.calls[0][0]).toBe('https://provider.example/v1/chat/completions');
  });

  it('surfaces rate limiting with a controlled status, not upstream response details', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      error: { code: 'insufficient_quota', message: 'sensitive provider diagnostics' },
    }), { status: 429, headers: { 'content-type': 'application/json' } }));
    const provider = createAiProvider({ apiKey: 'test-key', model: 'gpt-6-luna', fetchImpl });

    await expect(provider.generate('career_agent.v1', {})).rejects.toMatchObject({
      statusCode: 429,
      message: 'AI provider rate limit reached',
      providerCode: 'insufficient_quota',
    });
  });

  it('rejects malformed output so the caller can use its validated fallback', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: 'not-json' } }],
    }), { status: 200, headers: { 'content-type': 'application/json' } }));
    const provider = createAiProvider({ apiKey: 'test-key', model: 'gpt-6-luna', fetchImpl });

    await expect(provider.generate('career_agent.v1', {})).rejects.toThrow('invalid JSON');
  });

  it('reports unconfigured calls without requiring or exposing a credential', async () => {
    const provider = createAiProvider({ apiKey: '', model: 'gpt-6-luna' });

    expect(provider.configured).toBe(false);
    expect(provider.model).toBeNull();
    await expect(provider.generate('career_agent.v1', {})).rejects.toMatchObject({ statusCode: 503 });
  });
});
