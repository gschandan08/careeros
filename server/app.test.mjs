import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createCareerOsServer } from './app.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const testKey = 'career-os-test-only-key';
const testResult = {
  engine: 'career_agent.v1',
  intent: 'general_career_question',
  answer: 'Use one small verified next step.',
  confidence: 'medium',
  evidence_refs: ['career_intent.target_track_id'],
  uncertainties: [],
  clarifying_questions: [],
  suggested_actions: [],
  safety_flags: ['none'],
};

let upstream;
let upstreamUrl;
let app;
let appUrl;
let fixtureDistDir;
let upstreamRequests = 0;
let upstreamStatus = 200;
let lastUpstreamBody;

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      server.off('error', reject);
      const address = server.address();
      resolve(`http://127.0.0.1:${address.port}`);
    });
  });
}

function close(server) {
  return new Promise((resolve) => {
    server.closeAllConnections?.();
    server.close(() => resolve());
  });
}

function validRequestBody() {
  return {
    engine: 'career_agent.v1',
    input: {
      engine: 'career_agent.v1',
      career_dna: { schema_version: 'careerdna.v1' },
      user_message: 'Suggest one next step.',
    },
  };
}

describe('CareerOS HTTP application', () => {
  beforeAll(async () => {
    upstream = createServer(async (req, res) => {
      upstreamRequests += 1;
      let raw = '';
      for await (const chunk of req) raw += chunk;
      const body = JSON.parse(raw);
      lastUpstreamBody = body;

      if (body.model !== 'test-model' || req.url !== '/v1/chat/completions') {
        res.writeHead(400, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: { code: 'bad_request' } }));
      }

      if (upstreamStatus !== 200) {
        res.writeHead(upstreamStatus, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({
          error: { code: 'insufficient_quota', message: 'upstream-private-detail' },
        }));
      }

      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(testResult) } }] }));
    });
    upstreamUrl = await listen(upstream);

    fixtureDistDir = await mkdtemp(join(tmpdir(), 'careeros-dist-fixture-'));
    const sourceHtml = await readFile(join(repoRoot, 'index.html'), 'utf8');
    const sourceThemeScript = await readFile(join(repoRoot, 'public', 'theme-init.js'), 'utf8');
    await writeFile(join(fixtureDistDir, 'index.html'), sourceHtml, 'utf8');
    await writeFile(join(fixtureDistDir, 'theme-init.js'), sourceThemeScript, 'utf8');

    app = createCareerOsServer({
      apiKey: testKey,
      model: 'test-model',
      baseUrl: `${upstreamUrl}/v1`,
      allowedOrigins: ['https://app.careeros.example'],
      distDir: fixtureDistDir,
    });
    appUrl = await listen(app);
  });

  afterAll(async () => {
    await Promise.all([close(app), close(upstream)]);
    if (fixtureDistDir) {
      await rm(fixtureDistDir, { recursive: true, force: true });
    }
  });

  it('reports health and supported engines without returning credentials', async () => {
    const response = await fetch(`${appUrl}/health`);
    const body = await response.json();
    const serialized = JSON.stringify(body);

    expect(response.status).toBe(200);
    expect(body.status).toBe('ok');
    expect(body.configured).toBe(true);
    expect(body.provider).toBe('OpenAI-compatible');
    expect(body.model).toBe('test-model');
    expect(body.engines).toHaveLength(5);
    expect(serialized).not.toContain(testKey);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('x-frame-options')).toBe('DENY');
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
  });

  it('serves the theme bootstrap externally under a CSP without unsafe inline scripts', async () => {
    const response = await fetch(`${appUrl}/`);
    const html = await response.text();
    const contentSecurityPolicy = response.headers.get('content-security-policy') ?? '';

    expect(response.status).toBe(200);
    expect(contentSecurityPolicy).toMatch(/(?:^|;\s*)script-src 'self'(?:;|$)/);
    expect(contentSecurityPolicy).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(html).toContain('<script src="/theme-init.js"></script>');

    const themeScript = await fetch(`${appUrl}/theme-init.js`);
    expect(themeScript.status).toBe(200);
    expect(themeScript.headers.get('cache-control')).toBe('no-cache');
    expect(themeScript.headers.get('content-type')).toContain('javascript');
  });

  it('ignores spoofed forwarded-protocol headers unless a trusted proxy is explicitly configured', async () => {
    const response = await fetch(`${appUrl}/health`, {
      headers: { 'x-forwarded-proto': 'https' },
    });
    expect(response.headers.get('strict-transport-security')).toBeNull();

    const publicOrigin = `https://${new URL(appUrl).host}`;
    const spoofedSameOrigin = await fetch(`${appUrl}/health`, {
      headers: { origin: publicOrigin, 'x-forwarded-proto': 'https' },
    });
    expect(spoofedSameOrigin.status).toBe(403);

    const trustedProxyApp = createCareerOsServer({ trustProxyHeaders: true, apiKey: '', model: '' });
    const trustedProxyUrl = await listen(trustedProxyApp);
    try {
      const trustedResponse = await fetch(`${trustedProxyUrl}/health`, {
        headers: { 'x-forwarded-proto': 'https' },
      });
      expect(trustedResponse.headers.get('strict-transport-security')).toBe(
        'max-age=31536000; includeSubDomains',
      );
    } finally {
      await close(trustedProxyApp);
    }
  });

  it('allows configured CORS preflight and rejects unrelated origins', async () => {
    const preflight = await fetch(`${appUrl}/api/careeros/engine`, {
      method: 'OPTIONS',
      headers: { origin: 'https://app.careeros.example' },
    });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe('https://app.careeros.example');
    expect(preflight.headers.get('access-control-allow-methods')).toContain('POST');

    const rejected = await fetch(`${appUrl}/health`, {
      headers: { origin: 'https://attacker.example' },
    });
    expect(rejected.status).toBe(403);
    expect(await rejected.json()).toEqual({ error: 'Origin not allowed' });
  });

  it('rejects malformed JSON and invalid Career DNA before contacting the provider', async () => {
    const originalCount = upstreamRequests;
    const malformed = await fetch(`${appUrl}/api/careeros/engine`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{not-json',
    });
    expect(malformed.status).toBe(400);
    expect((await malformed.json()).error).toBe('Invalid JSON body');

    const invalid = await fetch(`${appUrl}/api/careeros/engine`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ engine: 'career_agent.v1', input: { engine: 'career_agent.v1' } }),
    });
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).error).toContain('careerdna.v1');
    expect(upstreamRequests).toBe(originalCount);
  });

  it('proxies an engine request to the configured provider and returns only the result envelope', async () => {
    upstreamStatus = 200;
    const response = await fetch(`${appUrl}/api/careeros/engine`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validRequestBody()),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ data: testResult });
    expect(JSON.stringify(body)).not.toContain(testKey);
    expect(upstreamRequests).toBeGreaterThan(0);
  });

  it('drops non-contract Career DNA fields before forwarding and rejects unknown engine fields', async () => {
    const body = validRequestBody();
    body.input.career_dna.profile = {
      display_name: 'Private Student Name',
      is_demo_persona: false,
      email: 'private.student@example.com',
    };
    body.input.career_dna.personal_details = { phone: '+91 00000 00000' };
    upstreamStatus = 200;

    const response = await fetch(`${appUrl}/api/careeros/engine`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    expect(response.status).toBe(200);
    const providerPrompt = lastUpstreamBody.messages[1].content;
    expect(providerPrompt).toContain('"display_name":null');
    expect(providerPrompt).not.toContain('Private Student Name');
    expect(providerPrompt).not.toContain('private.student@example.com');
    expect(providerPrompt).not.toContain('+91 00000 00000');

    const requestCount = upstreamRequests;
    body.input.unknown_private_field = 'should not leave this server';
    const rejected = await fetch(`${appUrl}/api/careeros/engine`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    expect(rejected.status).toBe(400);
    expect(upstreamRequests).toBe(requestCount);
  });

  it('enforces a process-wide AI request ceiling across the HTTP route', async () => {
    const limitedApp = createCareerOsServer({
      apiKey: testKey,
      model: 'test-model',
      baseUrl: `${upstreamUrl}/v1`,
      maxRequestsPerMinute: 10,
      maxTotalRequestsPerMinute: 1,
    });
    const limitedUrl = await listen(limitedApp);
    try {
      const first = await fetch(`${limitedUrl}/api/careeros/engine`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(validRequestBody()),
      });
      const second = await fetch(`${limitedUrl}/api/careeros/engine`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(validRequestBody()),
      });

      expect(first.status).toBe(200);
      expect(second.status).toBe(429);
      expect((await second.json()).error).toContain('Too many requests');
    } finally {
      await close(limitedApp);
    }
  });

  it('surfaces a safe quota-specific message instead of disguising quota exhaustion as a transient limit', async () => {
    upstreamStatus = 429;
    const response = await fetch(`${appUrl}/api/careeros/engine`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validRequestBody()),
    });
    const body = await response.json();
    upstreamStatus = 200;

    expect(response.status).toBe(429);
    expect(body.error).toBe('AI provider quota is exhausted. Check provider billing or switch providers.');
    expect(JSON.stringify(body)).not.toContain('upstream-private-detail');
    expect(JSON.stringify(body)).not.toContain(testKey);
  });
});
