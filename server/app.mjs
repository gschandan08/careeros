import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENGINE_CONFIG } from './enginePrompts.mjs';
import { sanitizeEngineInput, sanitizeRepairRequest } from './inputSanitizer.mjs';
import { createAiProvider } from './provider.mjs';
import { createRateLimiter } from './rateLimiter.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = resolve(__dirname, '../dist');
const BODY_LIMIT = 128 * 1024;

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

const APP_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requestProtocol(req, trustProxyHeaders) {
  if (trustProxyHeaders) {
    const forwardedProtocol = String(req.headers['x-forwarded-proto'] ?? '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (forwardedProtocol === 'http' || forwardedProtocol === 'https') return forwardedProtocol;
  }
  return req.socket.encrypted ? 'https' : 'http';
}

function securityHeaders(req, contentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'", trustProxyHeaders = false) {
  const headers = {
    'content-security-policy': contentSecurityPolicy,
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  };
  if (requestProtocol(req, trustProxyHeaders) === 'https') {
    headers['strict-transport-security'] = 'max-age=31536000; includeSubDomains';
  }
  return headers;
}

function isSameOrigin(req, origin, trustProxyHeaders) {
  if (!origin) return true;

  try {
    const protocol = requestProtocol(req, trustProxyHeaders);
    const host = req.headers.host;

    if (!host) return false;

    return new URL(origin).origin === `${protocol}://${host}`;
  } catch {
    return false;
  }
}

function readAllowedOrigins(value) {
  const configured = Array.isArray(value)
    ? value
    : String(value ?? 'http://localhost:5173,http://127.0.0.1:5173').split(',');
  return configured.map((origin) => String(origin).trim()).filter(Boolean);
}

function reply(req, res, status, body, origin = '', trustProxyHeaders = false) {
  const headers = {
    ...securityHeaders(req, undefined, trustProxyHeaders),
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  };

  if (origin) {
    headers['access-control-allow-origin'] = origin;
    headers.vary = 'Origin';
  }

  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;

    if (size > BODY_LIMIT) {
      throw Object.assign(new Error('Request too large'), { statusCode: 413 });
    }

    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON body'), { statusCode: 400 });
  }
}

async function serveStatic(req, res, pathname, trustProxyHeaders, distDir = DIST_DIR) {
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, securityHeaders(req, undefined, trustProxyHeaders));
    return res.end('Bad request');
  }

  const relativePath = decodedPath.replace(/^\/+/, '');
  let filePath = resolve(distDir, relativePath || 'index.html');

  if (filePath !== distDir && !filePath.startsWith(distDir + sep)) {
    res.writeHead(403, securityHeaders(req, undefined, trustProxyHeaders));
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

      filePath = resolve(distDir, 'index.html');
      content = await readFile(filePath);
    }

    const extension = extname(filePath).toLowerCase();
    const isHtml = extension === '.html';

    res.writeHead(200, {
      ...securityHeaders(req, isHtml ? APP_CSP : "default-src 'none'; frame-ancestors 'none'", trustProxyHeaders),
      'content-type': MIME_TYPES[extension] ?? 'application/octet-stream',
      'cache-control': isHtml
        ? 'no-cache'
        : 'public, max-age=31536000, immutable',
    });

    if (req.method === 'HEAD') return res.end();

    return res.end(content);
  } catch {
    res.writeHead(404, {
      ...securityHeaders(req, undefined, trustProxyHeaders),
      'content-type': 'text/plain; charset=utf-8',
    });
    return res.end('Not found');
  }
}

export function createCareerOsServer({
  apiKey,
  model,
  baseUrl,
  reasoningEffort,
  allowedOrigins,
  distDir = DIST_DIR,
  maxRequestsPerMinute = 30,
  maxTotalRequestsPerMinute = 60,
  maxRateLimitClients = 2_048,
  trustProxyHeaders = process.env.CAREEROS_TRUST_PROXY_HEADERS === 'true',
  fetchImpl = fetch,
} = {}) {
  const resolvedDistDir = resolve(distDir);
  const resolvedApiKey = String(
    apiKey !== undefined
      ? apiKey
      : process.env.AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim() || '',
  ).trim();
  const resolvedModel = String(
    model !== undefined
      ? model
      : process.env.AI_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || (resolvedApiKey ? 'gpt-6-luna' : ''),
  ).trim();
  const resolvedBaseUrl = String(
    baseUrl !== undefined
      ? baseUrl
      : process.env.AI_BASE_URL?.trim() || process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1',
  ).trim();
  const resolvedReasoningEffort = String(
    reasoningEffort !== undefined
      ? reasoningEffort
      : process.env.AI_REASONING_EFFORT?.trim() || 'low',
  ).trim();
  const originAllowlist = readAllowedOrigins(
    allowedOrigins ?? process.env.CAREEROS_ALLOWED_ORIGINS,
  );
  const rateLimiter = createRateLimiter({
    maxRequestsPerClient: maxRequestsPerMinute,
    maxRequestsGlobal: maxTotalRequestsPerMinute,
    maxClients: maxRateLimitClients,
  });
  const ai = createAiProvider({
    apiKey: resolvedApiKey,
    model: resolvedModel,
    baseUrl: resolvedBaseUrl,
    reasoningEffort: resolvedReasoningEffort,
    fetchImpl,
  });

  const server = createServer(async (req, res) => {
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
    const isAllowedOrigin =
      !origin || isSameOrigin(req, origin, trustProxyHeaders) || originAllowlist.includes(origin);

    if (!isAllowedOrigin) {
      return reply(req, res, 403, { error: 'Origin not allowed' }, '', trustProxyHeaders);
    }

    if (req.method === 'OPTIONS') {
      const headers = {
        ...securityHeaders(req, undefined, trustProxyHeaders),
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
        req,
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
        trustProxyHeaders,
      );
    }

    if (pathname === '/api/careeros/engine') {
      if (req.method !== 'POST') {
        return reply(req, res, 405, { error: 'Method not allowed' }, origin, trustProxyHeaders);
      }

      if (!rateLimiter.allow(req.socket.remoteAddress ?? 'unknown')) {
        return reply(
          req,
          res,
          429,
          { error: 'Too many requests; try again shortly' },
          origin,
          trustProxyHeaders,
        );
      }

      if (!ai.configured) {
        return reply(
          req,
          res,
          503,
          {
            error:
              'AI provider is not configured. Set AI_API_KEY or OPENAI_API_KEY on the server.',
          },
          origin,
          trustProxyHeaders,
        );
      }

      const contentType = req.headers['content-type'] ?? '';

      if (!contentType.toLowerCase().includes('application/json')) {
        return reply(
          req,
          res,
          415,
          { error: 'Content-Type must be application/json' },
          origin,
          trustProxyHeaders,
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
          return reply(req, res, 400, { error: 'Invalid engine request' }, origin, trustProxyHeaders);
        }

        const engine = body.engine;

        const sanitizedInput = sanitizeEngineInput(engine, body.input);
        if (!sanitizedInput) {
          return reply(
            req,
            res,
            400,
            {
              error: 'Request must match the engine contract and normalized careerdna.v1 snapshot',
            },
            origin,
            trustProxyHeaders,
          );
        }

        const repair = Object.hasOwn(body, 'repair') ? sanitizeRepairRequest(body.repair) : null;
        if (Object.hasOwn(body, 'repair') && !repair) {
          return reply(req, res, 400, { error: 'Invalid response-repair request' }, origin, trustProxyHeaders);
        }
        const data = await ai.generate(engine, sanitizedInput, repair);

        return reply(req, res, 200, { data }, origin, trustProxyHeaders);
      } catch (error) {
        const status =
          typeof error?.statusCode === 'number'
            ? error.statusCode
            : typeof error?.status === 'number'
              ? error.status
              : 502;
        if (status >= 500 || typeof error?.providerCode === 'string') {
          console.error('[CareerOS AI Error]', {
            name: error?.name,
            statusCode: error?.statusCode,
            providerCode: error?.providerCode,
          });
        }
        const message =
          typeof error?.message === 'string' && error.message.startsWith('AI provider ')
            ? error.message
            : (status === 400 || status === 413) && typeof error?.message === 'string'
              ? error.message
            : status === 429
              ? 'AI provider rate limit reached. Wait briefly before retrying.'
              : 'AI engine request failed';

        return reply(req, res, status, { error: message }, origin, trustProxyHeaders);
      }
    }

    if (
      (req.method === 'GET' || req.method === 'HEAD') &&
      !pathname.startsWith('/api/')
    ) {
      return serveStatic(req, res, pathname, trustProxyHeaders, resolvedDistDir);
    }

    return reply(req, res, 404, { error: 'Not found' }, origin, trustProxyHeaders);
  });
  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;
  server.keepAliveTimeout = 5_000;
  server.maxHeadersCount = 100;
  server.aiStatus = {
    configured: ai.configured,
    provider: ai.configured ? ai.provider : null,
    model: ai.model,
    engineCount: Object.keys(ENGINE_CONFIG).length,
  };
  return server;
}
