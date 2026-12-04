import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { securityHeaders } from './httpHeaders.mjs';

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

export async function serveStatic(req, res, pathname, trustProxyHeaders, distDir) {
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
      'cache-control': /^\/assets\/[\w.-]+-[\w-]{8,}\.[\w]+$/.test(decodedPath)
        ? 'public, max-age=31536000, immutable' : 'no-cache',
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
