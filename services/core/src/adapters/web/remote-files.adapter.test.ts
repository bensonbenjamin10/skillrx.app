import { describe, expect, it } from 'vitest';
import { FetchRemoteFiles } from './remote-files.adapter';

const allow = (h: string) => h === 'upload.wikimedia.org';
const fakeFetch = (routes: Record<string, () => Response>): typeof fetch =>
  (async (input: URL | string) => {
    const r = routes[String(input)];
    if (!r) throw new TypeError('no route');
    return r();
  }) as typeof fetch;

describe('FetchRemoteFiles', () => {
  it('follows a redirect within allowed hosts', async () => {
    const f = new FetchRemoteFiles(fakeFetch({
      'https://upload.wikimedia.org/a.png': () => new Response(null, { status: 302, headers: { location: '/b.png' } }),
      'https://upload.wikimedia.org/b.png': () => new Response(new Uint8Array([1, 2, 3])),
    }));
    expect([...(await f.fetch(new URL('https://upload.wikimedia.org/a.png'), { maxBytes: 10, allowHost: allow }))]).toEqual([1, 2, 3]);
  });

  it('refuses a redirect to a host it does not allow (no request is made there)', async () => {
    const f = new FetchRemoteFiles(fakeFetch({
      'https://upload.wikimedia.org/a.png': () => new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/latest' } }),
    }));
    await expect(f.fetch(new URL('https://upload.wikimedia.org/a.png'), { maxBytes: 10, allowHost: allow })).rejects.toMatchObject({ code: 'REMOTE_REFUSED' });
  });

  it('stops reading past the limit, whatever the length header says', async () => {
    const f = new FetchRemoteFiles(fakeFetch({ 'https://upload.wikimedia.org/a.png': () => new Response(new Uint8Array(20)) }));
    await expect(f.fetch(new URL('https://upload.wikimedia.org/a.png'), { maxBytes: 10, allowHost: allow })).rejects.toMatchObject({ code: 'REMOTE_TOO_LARGE' });
  });

  it('a download that breaks off is UNAVAILABLE', async () => {
    const broken = new ReadableStream<Uint8Array>({ start(c) { c.enqueue(new Uint8Array([1])); c.error(new Error('reset')); } });
    const f = new FetchRemoteFiles(fakeFetch({ 'https://upload.wikimedia.org/a.png': () => new Response(broken) }));
    await expect(f.fetch(new URL('https://upload.wikimedia.org/a.png'), { maxBytes: 10, allowHost: allow })).rejects.toMatchObject({ code: 'REMOTE_UNAVAILABLE' });
  });

  it('a 5xx is UNAVAILABLE, a 404 is REFUSED, a network error is UNAVAILABLE', async () => {
    const f = new FetchRemoteFiles(fakeFetch({
      'https://upload.wikimedia.org/5.png': () => new Response('x', { status: 503 }),
      'https://upload.wikimedia.org/4.png': () => new Response('x', { status: 404 }),
    }));
    const o = { maxBytes: 10, allowHost: allow };
    await expect(f.fetch(new URL('https://upload.wikimedia.org/5.png'), o)).rejects.toMatchObject({ code: 'REMOTE_UNAVAILABLE' });
    await expect(f.fetch(new URL('https://upload.wikimedia.org/4.png'), o)).rejects.toMatchObject({ code: 'REMOTE_REFUSED' });
    await expect(f.fetch(new URL('https://upload.wikimedia.org/x.png'), o)).rejects.toMatchObject({ code: 'REMOTE_UNAVAILABLE' });
  });
});
