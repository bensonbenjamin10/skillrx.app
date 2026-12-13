import { spawn, type ChildProcess } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TERMS_VERSION } from '@skillrx/contracts';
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
});

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const probe = createServer().listen(0, () => {
      const address = probe.address();
      probe.close(() => (address && typeof address === 'object' ? resolve(address.port) : reject(new Error('no port'))));
    });
  });

describe('the web server (serve.mjs)', () => {
  let server: ChildProcess;
  let origin = '';
  const get = (path: string) => fetch(`${origin}${path}`, { redirect: 'manual' });

  beforeAll(async () => {
    const root = mkdtempSync(join(tmpdir(), 'skillrx-web-'));
    writeFileSync(join(root, 'index.html'), '<!doctype html><title>SkillRx</title><div id="root"></div>');
    cpSync(join(app, 'public', 'legal'), join(root, 'legal'), { recursive: true });
    const port = await freePort();
    origin = `http://127.0.0.1:${port}`;
    server = spawn(process.execPath, [join(app, 'serve.mjs')], { env: { ...process.env, PORT: String(port), WEB_ROOT: root }, stdio: ['ignore', 'pipe', 'inherit'] });
    await new Promise<void>((resolve, reject) => {
      server.stdout!.once('data', () => resolve());
      server.once('exit', (code) => reject(new Error(`serve.mjs stopped (${code})`)));
    });
  });
  afterAll(() => {
    server?.kill();
  });

  it('answers the terms and the privacy addresses with their own pages, never the app', async () => {
    for (const [path, title] of [[`/terms/${TERMS_VERSION}`, 'Terms of use'], ['/privacy', 'Privacy policy'], ['/privacy/', 'Privacy policy'], ['/privacy?from=app', 'Privacy policy']] as const) {
      const r = await get(path);
      const html = await r.text();
      expect(r.status, path).toBe(200);
      expect(r.headers.get('content-type'), path).toBe('text/html; charset=utf-8');
      expect(r.headers.get('cache-control'), path).toBe('no-cache');
      expect(r.headers.get('x-frame-options'), path).toBe('DENY');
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
    const empty = mkdtempSync(join(tmpdir(), 'skillrx-web-'));
    writeFileSync(join(empty, 'index.html'), '<div id="root"></div>');
    expect(existsSync(join(empty, 'legal'))).toBe(false);
    const port = await freePort();
    const bare = spawn(process.execPath, [join(app, 'serve.mjs')], { env: { ...process.env, PORT: String(port), WEB_ROOT: empty }, stdio: ['ignore', 'pipe', 'inherit'] });
    try {
      await new Promise<void>((resolve) => bare.stdout!.once('data', () => resolve()));
      const r = await fetch(`http://127.0.0.1:${port}/privacy`);
      expect(r.status).toBe(503);
      expect(await r.text()).not.toContain('id="root"');
    } finally {
      bare.kill();
    }
  });
});
