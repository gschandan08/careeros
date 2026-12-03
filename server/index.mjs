import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENGINE_CONFIG } from './enginePrompts.mjs';
import { createAiProvider } from './provider.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = resolve(__dirname, '../dist');

const PORT = Number(process.env.PORT ?? process.env.CAREEROS_PORT ?? 8787);
const API_KEY = process.env.AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim() || '';
const MODEL = process.env.AI_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || (API_KEY ? 'gpt-6-luna' : '');
const API_BASE_URL = process.env.AI_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1';
const REASONING_EFFORT = process.env.AI_REASONING_EFFORT?.trim() || 'low';

const BODY_LIMIT = 128 * 1024;
const MAX_REQUESTS_PER_MINUTE = 30;
const WINDOW_MS = 60_000;
const RATE_BUCKETS = new Map();

const configuredOrigins = (
  process.env.CAREEROS_ALLOWED_ORIGINS ??
  'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

const ai = createAiProvider({
  apiKey: API_KEY,
  model: MODEL,
  baseUrl: API_BASE_URL,
  reasoningEffort: REASONING_EFFORT,
});

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
};

function isSameOrigin(req, origin) {
  if (!origin) return true;

  try {
    const protocol = String(req.headers['x-forwarded-proto'] ?? 'http')
      .split(',')[0]
      .trim();
    const host = req.headers.host;

    if (!host) return false;

    return new URL(origin).origin === `${protocol}://${host}`;
  } catch {
    return false;
  }
}

function isAllowedOrigin(req, origin) {
  return (
    !origin ||
    isSameOrigin(req, origin) ||
    configuredOrigins.includes(origin)
  );
}

function reply(res, status, body, origin = '') {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  };

  if (origin) {
    headers['access-control-allow-origin'] = origin;
    headers.vary = 'Origin';
  }

  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;

    if (size > BODY_LIMIT) {
      throw Object.assign(new Error('Request too large'), {
        statusCode: 413,
      });
    }

    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON body'), {
      statusCode: 400,
    });
  }
}

function allowedByRateLimit(clientId) {
  const now = Date.now();
  const recent = (RATE_BUCKETS.get(clientId) ?? []).filter(
    (time) => now - time < WINDOW_MS,
  );

  if (recent.length >= MAX_REQUESTS_PER_MINUTE) return false;

  recent.push(now);
  RATE_BUCKETS.set(clientId, recent);

  if (RATE_BUCKETS.size > 1000) {
    for (const [key, times] of RATE_BUCKETS) {
      if (times.every((time) => now - time >= WINDOW_MS)) {
        RATE_BUCKETS.delete(key);
      }
    }
  }

  return true;
}

async function generate(engine, input, repair) {
  return ai.generate(engine, input, repair);
}

async function serveStatic(req, res, pathname) {
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }

  const relativePath = decodedPath.replace(/^\/+/, '');
  let filePath = resolve(DIST_DIR, relativePath || 'index.html');

  if (filePath !== DIST_DIR && !filePath.startsWith(DIST_DIR + sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  try {
    let content;

    try {
      content = await readFile(filePath);
    } catch (error) {
      // Missing frontend routes should load the React application.
      // Missing asset files should remain genuine 404s.
      if (extname(decodedPath)) throw error;

      filePath = resolve(DIST_DIR, 'index.html');
      content = await readFile(filePath);
    }

    const extension = extname(filePath).toLowerCase();
    const isHtml = extension === '.html';

    res.writeHead(200, {
      'content-type': MIME_TYPES[extension] ?? 'application/octet-stream',
      'cache-control': isHtml
        ? 'no-cache'
        : 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
    });

    if (req.method === 'HEAD') return res.end();

    return res.end(content);
  } catch {
    res.writeHead(404, {
      'content-type': 'text/plain; charset=utf-8',
      'x-content-type-options': 'nosniff',
    });
    return res.end('Not found');
  }
}

const server = createServer(async (req, res) => {
  const origin =
    typeof req.headers.origin === 'string' ? req.headers.origin : '';

  if (!isAllowedOrigin(req, origin)) {
    return reply(res, 403, { error: 'Origin not allowed' });
  }

  if (req.method === 'OPTIONS') {
    const headers = {
      'access-control-allow-methods': 'POST, GET, HEAD, OPTIONS',
      'access-control-allow-headers': 'content-type',
      'access-control-max-age': '600',
      vary: 'Origin',
    };

    if (origin) headers['access-control-allow-origin'] = origin;

    res.writeHead(204, headers);
    return res.end();
  }

  const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;

  if (req.method === 'GET' && pathname === '/health') {
    return reply(
      res,
      200,
      {
        status: 'ok',
        configured: ai.configured,
        provider: ai.configured ? ai.provider : null,
        model: ai.model,
        engines: Object.keys(ENGINE_CONFIG),
      },
      origin,
    );
  }

  if (pathname === '/api/careeros/engine') {
    if (req.method !== 'POST') {
      return reply(res, 405, { error: 'Method not allowed' }, origin);
    }

    if (!allowedByRateLimit(req.socket.remoteAddress ?? 'unknown')) {
      return reply(
        res,
        429,
        { error: 'Too many requests; try again shortly' },
        origin,
      );
    }

    if (!ai.configured) {
      return reply(
        res,
        503,
        {
          error:
            'AI provider is not configured. Set OPENAI_API_KEY (and optionally OPENAI_MODEL) on the server.',
        },
        origin,
      );
    }

    const contentType = req.headers['content-type'] ?? '';

    if (!contentType.toLowerCase().includes('application/json')) {
      return reply(
        res,
        415,
        { error: 'Content-Type must be application/json' },
        origin,
      );
    }

    try {
      const body = await readJson(req);

      if (
        !isRecord(body) ||
        typeof body.engine !== 'string' ||
        !Object.hasOwn(ENGINE_CONFIG, body.engine) ||
        !isRecord(body.input)
      ) {
        return reply(res, 400, { error: 'Invalid engine request' }, origin);
      }

      const engine = body.engine;

      if (
        body.input.engine !== engine ||
        !isRecord(body.input.career_dna) ||
        body.input.career_dna.schema_version !== 'careerdna.v1'
      ) {
        return reply(
          res,
          400,
          {
            error:
              'Request must include the matching engine and normalized careerdna.v1 snapshot',
          },
          origin,
        );
      }

      const repair = body.repair && isRecord(body.repair)
        ? body.repair
        : null;

      const data = await generate(engine, body.input, repair);

      return reply(res, 200, { data }, origin);
    } catch (error) {
      console.error('[CareerOS AI Error]', {
        name: error?.name,
        message: error?.message,
        status: error?.status,
        statusCode: error?.statusCode,
        code: error?.code,
      });

      const status =
        typeof error?.statusCode === 'number'
          ? error.statusCode
          : typeof error?.status === 'number'
            ? error.status
            : 502;

      return reply(
        res,
        status,
        {
          error:
            status === 429
              ? 'AI provider rate limit reached'
              : 'AI engine request failed',
        },
        origin,
      );
    }
  }

  if (
    (req.method === 'GET' || req.method === 'HEAD') &&
    !pathname.startsWith('/api/')
  ) {
    return serveStatic(req, res, pathname);
  }

  return reply(res, 404, { error: 'Not found' }, origin);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(
    `CareerOS server listening on port ${PORT}; AI provider configured: ${ai.configured} (${Object.keys(ENGINE_CONFIG).length} engines)`,
  );
});
