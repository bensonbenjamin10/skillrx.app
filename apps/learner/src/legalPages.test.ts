import { spawn, type ChildProcess } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { connect, createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { COMPANY, GRIEVANCE_OFFICER, SUPPORT_EMAIL, TERMS_VERSION } from '@skillrx/contracts';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PRIVACY_URL } from './sign-in/useTerms';

// Sign-up links to the terms and the privacy policy on skillrx.app, and installed apps keep those links for good.
// The web server must answer them with the legal pages, never with the app shell (website plan v2, section 0).
const app = join(__dirname, '..');
const pages = JSON.parse(readFileSync(join(app, 'legal-pages.json'), 'utf8')) as Record<string, string>;

describe('the legal pages', () => {
  it('has a page for the terms version the server asks doctors to accept, and for the privacy policy', () => {
    expect(Object.keys(pages)).toContain(`/terms/${TERMS_VERSION}`);
    expect(Object.keys(pages)).toContain(new URL(PRIVACY_URL).pathname);
    expect(Object.keys(pages)).toContain('/terms/2026-12-10'); // the first version: its address never moves
  });

  it('keeps every page as a file the web build copies (public/), saying which document it is', () => {
    for (const [path, file] of Object.entries(pages)) {
      const html = readFileSync(join(app, 'public', file), 'utf8');
      expect(html, path).toContain('<html lang="en">');
      expect(html, path).toMatch(path.startsWith('/terms/') ? /<h1>Terms of use<\/h1>/ : /<h1>Privacy policy<\/h1>/);
      if (path.startsWith('/terms/')) expect(html, path).toContain(`Version ${path.slice('/terms/'.length)}`);
    }
  });

  it('states the company and support facts exactly as @skillrx/contracts holds them, and no other address', () => {
    for (const [path, file] of Object.entries(pages)) {
      const html = readFileSync(join(app, 'public', file), 'utf8');
      expect(html, path).toContain(COMPANY.legalName);
      expect(html, path).toContain(COMPANY.address);
      expect(html, path).toContain(`href="mailto:${SUPPORT_EMAIL}"`);
      expect(html, path).toContain(`${GRIEVANCE_OFFICER.name}, at <a href="mailto:${GRIEVANCE_OFFICER.email}">`);
      expect(html, path).toContain(GRIEVANCE_OFFICER.hours);
      expect(html, path).toContain(GRIEVANCE_OFFICER.acknowledgeWithin);
      const emails = new Set(html.match(/[\w.+-]+@[\w-]+\.[\w.]+/g));
      expect([...emails].sort(), path).toEqual([GRIEVANCE_OFFICER.email, SUPPORT_EMAIL].sort());
      expect(html, path).not.toMatch(/not published yet|placeholder/i);
    }
  });
});

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const probe = createServer().listen(0, () => {
      const address = probe.address();
      probe.close(() => (address && typeof address === 'object' ? resolve(address.port) : reject(new Error('no port'))));
    });
  });

const temps: string[] = [];
const tempRoot = (withLegal: boolean) => {
  const root = mkdtempSync(join(tmpdir(), 'skillrx-web-'));
  temps.push(root);
  writeFileSync(join(root, 'index.html'), '<!doctype html><title>SkillRx</title><div id="root"></div>');
  if (withLegal) cpSync(join(app, 'public', 'legal'), join(root, 'legal'), { recursive: true });
  return root;
};
/** Starts the real serve.mjs on `root`; resolves once it listens, rejects if it stops first. */
const start = async (root: string): Promise<{ server: ChildProcess; port: number }> => {
  const port = await freePort();
  const server = spawn(process.execPath, [join(app, 'serve.mjs')], { env: { ...process.env, PORT: String(port), WEB_ROOT: root }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise<void>((resolve, reject) => {
    server.stdout!.once('data', () => resolve());
    server.once('exit', (code) => reject(new Error(`serve.mjs stopped (${code})`)));
  });
  return { server, port };
};
/** One raw request line, as a hostile client can send it (fetch would tidy the address first). */
const raw = (port: number, target: string) =>
  new Promise<string>((resolve, reject) => {
    let got = '';
    const socket = connect(port, '127.0.0.1', () => socket.write(`GET ${target} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`));
    socket.on('data', (d) => (got += String(d)));
    socket.on('close', () => resolve(got));
    socket.on('error', reject);
  });

describe('the web server (serve.mjs)', () => {
  let server: ChildProcess;
  let origin = '';
  let port = 0;
  const get = (path: string) => fetch(`${origin}${path}`, { redirect: 'manual' });

  beforeAll(async () => {
    ({ server, port } = await start(tempRoot(true)));
    origin = `http://127.0.0.1:${port}`;
  });
  afterAll(() => {
    server?.kill();
    for (const dir of temps) rmSync(dir, { recursive: true, force: true });
  });

  it('answers the terms and the privacy addresses with their own pages, never the app', async () => {
    for (const [path, title] of [[`/terms/${TERMS_VERSION}`, 'Terms of use'], ['/privacy', 'Privacy policy'], ['/privacy/', 'Privacy policy'], ['/privacy?from=app', 'Privacy policy']] as const) {
      const r = await get(path);
      const html = await r.text();
      expect(r.status, path).toBe(200);
      expect(r.headers.get('content-type'), path).toBe('text/html; charset=utf-8');
      expect(r.headers.get('cache-control'), path).toBe('no-cache');
      expect(r.headers.get('x-frame-options'), path).toBe('DENY');
      expect(r.headers.get('x-robots-tag'), path).toBe('noindex'); // indexed on the website, not on the app's host
      expect(html, path).toContain(`<h1>${title}</h1>`);
      expect(html, path).not.toContain('id="root"');
    }
  });

  it('still answers every other address with the app, a terms version that does not exist included', async () => {
    for (const path of ['/', '/today', '/terms', '/terms/1999-01-01', '/privacy/more']) {
      const r = await get(path);
      expect(r.status, path).toBe(200);
      expect(await r.text(), path).toContain('id="root"');
    }
  });

  it('says so when a legal page is missing from the build, and does not show the app in its place', async () => {
    const empty = tempRoot(false);
    expect(existsSync(join(empty, 'legal'))).toBe(false);
    const bare = await start(empty);
    try {
      const r = await fetch(`http://127.0.0.1:${bare.port}/privacy`);
      expect(r.status).toBe(503);
      expect(r.headers.get('x-frame-options')).toBe('DENY');
      expect(await r.text()).not.toContain('id="root"');
    } finally {
      bare.server.kill();
    }
  });

  it('is not stopped by an address that names something every object has (review of PR 76, H1)', async () => {
    // `x://h/../../constructor` normalises to `constructor`: looked up in a plain object it found a function, the
    // file path could not be built, and the whole web app went down with one request.
    for (const target of ['x://h/../../constructor', 'x://h/../../__proto__', 'x://h/../../toString', '/constructor', '/%E0%A4%A']) {
      expect(await raw(port, target), target).toMatch(/^HTTP\/1\.1 (200|400) /);
    }
    const after = await get('/privacy');
    expect(after.status).toBe(200);
    expect(await after.text()).toContain('<h1>Privacy policy</h1>');
  });
});
