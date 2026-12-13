import { afterEach, describe, expect, it, vi } from 'vitest';
import { appOrigin, legalDoc } from './source';

afterEach(() => vi.unstubAllGlobals());

describe('fetching the app’s legal text', () => {
  it('never treats the site itself, or a relative address, as the app', () => {
    expect(appOrigin('/', 'https://skillrx.app')).toBeNull();
    expect(appOrigin('https://skillrx.app/', 'https://skillrx.app')).toBeNull();
    expect(appOrigin('https://app.skillrx.app', 'https://skillrx.app', 'app.skillrx.app')).toBeNull();
    expect(appOrigin('https://app.skillrx.app/x', 'https://skillrx.app', 'skillrx.app')).toBe('https://app.skillrx.app');
  });

  it('logs a typed code for every refusal', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', async () => new Response('<html><body><div id="root"></div></body></html>', { headers: { 'content-type': 'text/html' } }));
    expect(await legalDoc('https://app.test', 'https://site.test', '/legal/a.html')).toBeNull();
    vi.stubGlobal('fetch', async () => new Response('x', { status: 503 }));
    expect(await legalDoc('https://app.test', 'https://site.test', '/legal/b.html')).toBeNull();
    expect(await legalDoc('/', 'https://site.test', '/legal/c.html')).toBeNull();
    const lines = warn.mock.calls.map((c) => String(c[0]));
    expect(lines[0]).toMatch(/^website\.legal_unavailable code=PARSE file=\/legal\/a\.html ms=\d+$/);
    expect(lines[1]).toMatch(/code=HTTP_503/);
    expect(lines[2]).toMatch(/code=CONFIG/);
    warn.mockRestore();
  });
});
