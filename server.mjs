import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleMcp } from './src/mcp.mjs';
import { getOverview } from './src/store.mjs';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC_DIR = resolve(ROOT, 'public');
const PORT = Number(process.env.PORT) || 3847;
const HOST = process.env.HOST || '0.0.0.0';
const SITE_KEY_PATTERN = /^tpk_[A-Za-z0-9_-]+$/;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

export function readSiteKey(env = process.env) {
  const value = typeof env.TENSORPASS_SITE_KEY === 'string' ? env.TENSORPASS_SITE_KEY.trim() : '';
  return SITE_KEY_PATTERN.test(value) ? value : '';
}

export function renderIndexHtml(template, siteKey = readSiteKey()) {
  const siteKeyAttr = siteKey ? ` data-site-key="${siteKey}"` : '';
  const script = `<script src="https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1/dist/aiconnect-elements.js"${siteKeyAttr} defer></script>`;
  return template.replace('<!-- AICONNECT_SCRIPT -->', script);
}

function send(response, status, body, headers = {}) {
  response.writeHead(status, headers).end(body);
}

function safePublicPath(urlPath) {
  const decoded = decodeURIComponent(urlPath);
  const cleaned = normalize(decoded).replace(/^[/\\]+/, '');
  const resolved = resolve(PUBLIC_DIR, cleaned);
  const relativePath = relative(PUBLIC_DIR, resolved);
  if (relativePath.startsWith('..') || relativePath.includes('..')) {
    return null;
  }
  return resolved;
}

async function serveIndex(response) {
  const template = await readFile(join(PUBLIC_DIR, 'index.html'), 'utf8');
  const html = renderIndexHtml(template);
  send(response, 200, html, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
  });
}

async function serveStatic(urlPath, response) {
  const filePath = safePublicPath(urlPath);
  if (!filePath) {
    send(response, 400, 'Bad request', { 'content-type': 'text/plain; charset=utf-8' });
    return;
  }

  try {
    const body = await readFile(filePath);
    const type = MIME_TYPES[extname(filePath)] ?? 'application/octet-stream';
    send(response, 200, body, { 'content-type': type });
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      send(response, 404, 'Not found', { 'content-type': 'text/plain; charset=utf-8' });
      return;
    }
    throw error;
  }
}

export function createSupportServer() {
  return createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const { pathname } = url;

    const handled = (async () => {
      if (pathname === '/api/mcp') {
        await handleMcp(request, response);
        return;
      }

      if (pathname === '/api/overview' || pathname === '/api/bug-reports') {
        if (request.method !== 'GET') {
          send(response, 405, JSON.stringify({ error: 'Method not allowed' }), {
            Allow: 'GET',
            'content-type': 'application/json; charset=utf-8',
          });
          return;
        }
        const overview = getOverview();
        const payload = pathname === '/api/bug-reports' ? { bugReports: overview.bugReports } : overview;
        send(response, 200, JSON.stringify(payload), {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        });
        return;
      }

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        send(response, 405, 'Method not allowed', {
          Allow: 'GET, HEAD',
          'content-type': 'text/plain; charset=utf-8',
        });
        return;
      }

      if (pathname === '/' || pathname === '/index.html') {
        await serveIndex(response);
        return;
      }

      await serveStatic(pathname, response);
    })();

    handled.catch((error) => {
      console.error(error);
      if (!response.headersSent) {
        send(response, 500, 'Internal server error', { 'content-type': 'text/plain; charset=utf-8' });
      }
    });
  });
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isDirectRun) {
  const server = createSupportServer();
  server.listen(PORT, HOST, () => {
    const siteKey = readSiteKey();
    console.log(`AI Connect Support Center on http://127.0.0.1:${PORT}`);
    console.log(siteKey ? 'TensorPass site key is set.' : 'TensorPass site key is unset; data-site-key omitted.');
  });
}
