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

function successfulResponse(result = validAgentResult) {
  return new Response(JSON.stringify({
    choices: [{ message: { content: JSON.stringify(result) } }],
  }), { status: 200, headers: { 'content-type': 'application/json' } });
}

describe('OpenAI-compatible provider adapter', () => {
  it('rejects remote plaintext endpoints and URLs containing credentials or query strings', () => {
    expect(() => createAiProvider({
      apiKey: 'server-only-test-key',
      model: 'custom-model',
      baseUrl: 'http://provider.example/v1',
    })).toThrow('must use HTTPS');

    expect(() => createAiProvider({
      apiKey: 'server-only-test-key',
      model: 'custom-model',
      baseUrl: 'https://user:password@provider.example/v1',
    })).toThrow('must not include credentials');

    expect(() => createAiProvider({
      apiKey: 'server-only-test-key',
      model: 'custom-model',
      baseUrl: 'https://provider.example/v1?debug=true',
    })).toThrow('must not include credentials');

    expect(createAiProvider({
      apiKey: 'local-test-key',
      model: 'test-model',
      baseUrl: 'http://127.0.0.1:8787/v1',
    }).configured).toBe(true);
  });

  it('sends server auth and a strict engine JSON schema with bounded output tokens', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(successfulResponse());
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
    expect(requestBody.response_format.json_schema.schema.properties.clarifying_questions.maxItems).toBe(2);
    expect(requestBody.max_completion_tokens).toBe(1200);
    expect(requestBody.store).toBe(false);
    expect(requestBody.reasoning_effort).toBe('low');
    expect(output).toEqual(validAgentResult);
    expect(provider.provider).toBe('OpenAI');
  });

  it('supports configurable OpenAI-compatible endpoints without changing engine contracts', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(successfulResponse());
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

  it('supports Groq strict JSON schemas and omits the unsupported store parameter', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(successfulResponse());
    const provider = createAiProvider({
      apiKey: 'groq-test-key',
      model: 'openai/gpt-oss-20b',
      baseUrl: 'https://api.groq.com/openai/v1',
      reasoningEffort: 'low',
      fetchImpl,
    });

    await provider.generate('career_agent.v1', { engine: 'career_agent.v1' });

    const [, options] = fetchImpl.mock.calls[0];
    const requestBody = JSON.parse(options.body);
    expect(provider.provider).toBe('Groq');
    expect(requestBody.response_format.json_schema.strict).toBe(true);
    expect(requestBody.reasoning_effort).toBe('low');
    expect(requestBody).not.toHaveProperty('store');
    const schema = requestBody.response_format.json_schema.schema;
    expect(schema.properties.clarifying_questions).not.toHaveProperty('maxItems');
    expect(schema.properties.suggested_actions).not.toHaveProperty('maxItems');
  });

  it('distinguishes exhausted quota from a temporary request rate limit without leaking upstream text', async () => {
    const quotaProvider = createAiProvider({
      apiKey: 'test-key',
      model: 'gpt-6-luna',
      fetchImpl: vi.fn().mockResolvedValue(new Response(JSON.stringify({
        error: { code: 'insufficient_quota', message: 'private upstream diagnostic' },
      }), { status: 429, headers: { 'content-type': 'application/json' } })),
    });
    await expect(quotaProvider.generate('career_agent.v1', {})).rejects.toMatchObject({
      statusCode: 429,
      providerCode: 'insufficient_quota',
      message: 'AI provider quota is exhausted. Check provider billing or switch providers.',
    });

    const limitedProvider = createAiProvider({
      apiKey: 'test-key',
      model: 'gpt-6-luna',
      fetchImpl: vi.fn().mockResolvedValue(new Response(JSON.stringify({
        error: { code: 'rate_limit_exceeded', message: 'private upstream diagnostic' },
      }), { status: 429, headers: { 'content-type': 'application/json' } })),
    });
    await expect(limitedProvider.generate('career_agent.v1', {})).rejects.toMatchObject({
      statusCode: 429,
      providerCode: 'rate_limit_exceeded',
      message: 'AI provider rate limit reached. Wait briefly before retrying.',
    });
  });

  it('reports rejected credentials with a safe, actionable message', async () => {
    const provider = createAiProvider({
      apiKey: 'test-key',
      model: 'gpt-6-luna',
      fetchImpl: vi.fn().mockResolvedValue(new Response(JSON.stringify({
        error: { code: 'invalid_api_key', message: 'private upstream diagnostic' },
      }), { status: 401, headers: { 'content-type': 'application/json' } })),
    });

    await expect(provider.generate('career_agent.v1', {})).rejects.toMatchObject({
      statusCode: 401,
      message: 'AI provider rejected its server-side API key. Check the configured credential.',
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
