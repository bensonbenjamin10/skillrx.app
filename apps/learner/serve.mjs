/* global process, URL */
// The learner web app on Railway: serves the static `expo export` (dist-web) as a single-page app.
// No dependencies: Node's http module only. Security headers per docs/domains/ops.md (the consent page must not be
// framed). Hashed bundles are cached for a year; index.html never, so a deploy is picked up on the next load.
// The legal pages (legal-pages.json: the terms, by version, and the privacy policy) are plain HTML files at fixed
// addresses that installed apps link to; they are never the app shell, and an address in that list never moves.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
// WEB_ROOT: another folder to serve (the server's own test).
const root = resolve(process.env.WEB_ROOT ?? join(here, 'dist-web'));
// A Map, so only the listed addresses match: a plain object would also answer to `constructor` and its like.
const LEGAL = new Map(Object.entries(JSON.parse(readFileSync(join(here, 'legal-pages.json'), 'utf8'))));
const port = Number(process.env.PORT ?? 8080);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.map': 'application/json',
};
const SECURITY = {
  'Content-Security-Policy': "frame-ancestors 'none'",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

// Text files go gzipped when the browser accepts it (the app bundle is ~2 MB raw, ~0.5 MB gzipped): the first load is
// the one wait a doctor sees. Files never change while the server runs, so each is compressed once.
const GZIP = new Set(['.html', '.js', '.css', '.json', '.svg', '.ttf', '.map']);
const gzipped = new Map();
const gzipOf = (file) => {
  if (!gzipped.has(file)) gzipped.set(file, gzipSync(readFileSync(file), { level: 9 }));
  return gzipped.get(file);
};

function answer(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, SECURITY).end();
    return;
  }
  if (req.url === '/healthz') {
    res.writeHead(200, { ...SECURITY, 'Content-Type': 'text/plain' }).end('ok');
    return;
  }
  let path;
  try {
    path = normalize(decodeURIComponent((req.url ?? '/').split('?')[0]));
  } catch {
    res.writeHead(400, SECURITY).end();
    return;
  }
  const legal = LEGAL.get(path.length > 1 ? path.replace(/\/$/, '') : path);
  let file = join(root, legal ?? path);
  const isAsset = file.startsWith(root) && existsSync(file) && statSync(file).isFile();
  if (legal && !isAsset) {
    // A legal page that is missing from the build is an error to see, never the app shell in its place.
    res.writeHead(503, { ...SECURITY, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }).end('This page is not available right now.');
    return;
  }
  if (!isAsset) file = join(root, 'index.html'); // client-side routes
  const hashed = isAsset && /\/_expo\/|\/assets\//.test(path);
  const gzip = GZIP.has(extname(file)) && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''));
  const body = gzip ? gzipOf(file) : null;
  res.writeHead(200, {
    ...SECURITY,
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
    // The legal text is indexed once, on the website (skillrx.app), which reads this HTML and not this header.
    ...(legal ? { 'X-Robots-Tag': 'noindex' } : {}),
    Vary: 'Accept-Encoding',
    ...(body ? { 'Content-Encoding': 'gzip', 'Content-Length': body.length } : {}),
  });
  if (req.method === 'HEAD') res.end();
  else if (body) res.end(body);
  else createReadStream(file).pipe(res);
}

createServer((req, res) => {
  // No request may stop the server: one that cannot be answered gets a 400, and the next is served as usual.
  try {
    answer(req, res);
  } catch {
    if (!res.headersSent) res.writeHead(400, SECURITY);
    res.end();
  }
}).listen(port, () => process.stdout.write(`learner web on :${port}\n`));
