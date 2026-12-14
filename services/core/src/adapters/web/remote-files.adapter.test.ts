import { createServer, request as httpRequest, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { askPublic, type AskUrl, FetchRemoteFiles, guardedLookup, type RemoteAnswer } from './remote-files.adapter';
import { isPublicAddress } from './public-address';

const refuse = (u: URL): string | null => (u.protocol === 'https:' && u.hostname.endsWith('.example.org') ? null : `${u.hostname} is refused`);
async function* chunks(...parts: Uint8Array[]) {
  for (const p of parts) yield p;
}
const answer = (a: Partial<RemoteAnswer>): RemoteAnswer => ({ status: 200, location: null, length: 0, body: chunks(), drop: () => undefined, ...a });
const fakeAsk = (routes: Record<string, () => RemoteAnswer>, asked: string[] = []): AskUrl =>
  async (url) => {
    asked.push(String(url));
    const r = routes[String(url)];
    if (!r) throw new TypeError('no route');
    return r();
  };
const o = { maxBytes: 10, refuse };

describe('FetchRemoteFiles', () => {
  it('follows a redirect the rule allows', async () => {
    const f = new FetchRemoteFiles(fakeAsk({
      'https://a.example.org/a.png': () => answer({ status: 302, location: '/b.png' }),
      'https://a.example.org/b.png': () => answer({ body: chunks(new Uint8Array([1, 2]), new Uint8Array([3])) }),
    }));
    expect([...(await f.fetch(new URL('https://a.example.org/a.png'), o))]).toEqual([1, 2, 3]);
  });

  it('asks the rule at every hop: a redirect it refuses is never requested', async () => {
    const asked: string[] = [];
    const f = new FetchRemoteFiles(fakeAsk({ 'https://a.example.org/a.png': () => answer({ status: 302, location: 'http://169.254.169.254/latest' }) }, asked));
    await expect(f.fetch(new URL('https://a.example.org/a.png'), o)).rejects.toMatchObject({ code: 'REMOTE_REFUSED', message: '169.254.169.254 is refused' });
    expect(asked).toEqual(['https://a.example.org/a.png']);
  });

  it('gives up after three redirects, and on one with no or an unreadable location', async () => {
    const loop = new FetchRemoteFiles(fakeAsk({ 'https://a.example.org/a.png': () => answer({ status: 301, location: '/a.png' }) }));
    await expect(loop.fetch(new URL('https://a.example.org/a.png'), o)).rejects.toMatchObject({ code: 'REMOTE_REFUSED', message: 'too many redirects' });
    const none = new FetchRemoteFiles(fakeAsk({ 'https://a.example.org/a.png': () => answer({ status: 302 }) }));
    await expect(none.fetch(new URL('https://a.example.org/a.png'), o)).rejects.toMatchObject({ code: 'REMOTE_REFUSED' });
    const bad = new FetchRemoteFiles(fakeAsk({ 'https://a.example.org/a.png': () => answer({ status: 302, location: 'https://[' }) }));
    await expect(bad.fetch(new URL('https://a.example.org/a.png'), o)).rejects.toMatchObject({ code: 'REMOTE_REFUSED' });
  });

  it('stops reading past the limit, whatever the length header says', async () => {
    let dropped = 0;
    const f = new FetchRemoteFiles(fakeAsk({
      'https://a.example.org/a.png': () => answer({ body: chunks(new Uint8Array(8), new Uint8Array(8), new Uint8Array(8)), drop: () => void dropped++ }),
      'https://a.example.org/b.png': () => answer({ length: 11, drop: () => void dropped++ }),
    }));
    await expect(f.fetch(new URL('https://a.example.org/a.png'), o)).rejects.toMatchObject({ code: 'REMOTE_TOO_LARGE' });
    await expect(f.fetch(new URL('https://a.example.org/b.png'), o)).rejects.toMatchObject({ code: 'REMOTE_TOO_LARGE' });
    expect(dropped).toBe(2);
  });

  it('a download that breaks off is UNAVAILABLE', async () => {
    async function* broken() {
      yield new Uint8Array([1]);
      throw new Error('reset');
    }
    const f = new FetchRemoteFiles(fakeAsk({ 'https://a.example.org/a.png': () => answer({ body: broken() }) }));
    await expect(f.fetch(new URL('https://a.example.org/a.png'), o)).rejects.toMatchObject({ code: 'REMOTE_UNAVAILABLE' });
  });

  it('a 5xx or a 429 is UNAVAILABLE, a 404 is REFUSED, a network error is UNAVAILABLE', async () => {
    const f = new FetchRemoteFiles(fakeAsk({
      'https://a.example.org/5.png': () => answer({ status: 503 }),
      'https://a.example.org/429.png': () => answer({ status: 429 }),
      'https://a.example.org/4.png': () => answer({ status: 404 }),
    }));
    await expect(f.fetch(new URL('https://a.example.org/5.png'), o)).rejects.toMatchObject({ code: 'REMOTE_UNAVAILABLE' });
    await expect(f.fetch(new URL('https://a.example.org/429.png'), o)).rejects.toMatchObject({ code: 'REMOTE_UNAVAILABLE' });
    await expect(f.fetch(new URL('https://a.example.org/4.png'), o)).rejects.toMatchObject({ code: 'REMOTE_REFUSED' });
    await expect(f.fetch(new URL('https://a.example.org/x.png'), o)).rejects.toMatchObject({ code: 'REMOTE_UNAVAILABLE' });
  });
});

describe('guardedLookup: a name is connected to only at public addresses', () => {
  type Found = Array<{ address: string; family: number }>;
  const resolver = (found: Found | NodeJS.ErrnoException) =>
    ((_h: string, _o: object, cb: (e: NodeJS.ErrnoException | null, a?: Found) => void) => (found instanceof Error ? cb(found) : cb(null, found))) as never;
  const look = (found: Found | NodeJS.ErrnoException, options: object = {}) =>
    new Promise<{ err: NodeJS.ErrnoException | null; address?: unknown; family?: number }>((done) =>
      guardedLookup(isPublicAddress, resolver(found))('pictures.example.org', options, (err, address, family) => done({ err, address, family })));

  it('hands on a public address, as one or as the whole list', async () => {
    expect(await look([{ address: '52.216.1.1', family: 4 }])).toMatchObject({ err: null, address: '52.216.1.1', family: 4 });
    const all = [{ address: '52.216.1.1', family: 4 }, { address: '2620:0:861:ed1a::2:b', family: 6 }];
    expect(await look(all, { all: true })).toMatchObject({ err: null, address: all });
  });

  it('refuses the whole name when any of its addresses is not public, or it has none', async () => {
    for (const found of [
      [{ address: '10.0.0.8', family: 4 }],
      [{ address: '52.216.1.1', family: 4 }, { address: '127.0.0.1', family: 4 }],
      [{ address: 'fd12::8', family: 6 }],
      [{ address: '169.254.169.254', family: 4 }],
      [{ address: '::ffff:127.0.0.1', family: 6 }],
      [],
    ] as Found[])
      expect((await look(found, { all: true })).err, JSON.stringify(found)).toMatchObject({ code: 'REMOTE_NOT_PUBLIC' });
  });

  it('passes a resolver error on', async () => {
    expect((await look(Object.assign(new Error('nope'), { code: 'ENOTFOUND' }))).err).toMatchObject({ code: 'ENOTFOUND' });
  });
});

describe('askPublic, over a real socket (plain http to a local server stands in for https)', () => {
  let server: Server;
  let port: number;
  let hits: string[];
  beforeAll(async () => {
    server = createServer((req, res) => {
      hits.push(req.url ?? '');
      if (req.url === '/hop') return void res.writeHead(302, { location: '/pic' }).end();
      if (req.url === '/big') return void res.writeHead(200, { 'content-type': 'image/png' }).end(Buffer.alloc(64));
      if (req.url === '/gone') return void res.writeHead(404).end('no');
      res.writeHead(200, { 'content-type': 'image/png', 'content-length': '4' }).end(Buffer.from([9, 8, 7, 6]));
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    port = (server.address() as AddressInfo).port;
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));
  const at = (path: string) => new URL(`http://localhost:${port}${path}`);
  const any = () => null;

  it('with the real guard, a name that leads to this machine is refused and nothing reaches the server', async () => {
    hits = [];
    const f = new FetchRemoteFiles(askPublic({ request: httpRequest as never }));
    await expect(f.fetch(at('/pic'), { maxBytes: 10, refuse: any })).rejects.toMatchObject({ code: 'REMOTE_REFUSED', message: 'localhost is not a public address' });
    expect(hits).toEqual([]);
  });

  it('a literal address is refused before any connection', async () => {
    hits = [];
    const f = new FetchRemoteFiles(askPublic({ request: httpRequest as never, allow: () => true }));
    await expect(f.fetch(new URL(`http://127.0.0.1:${port}/pic`), { maxBytes: 10, refuse: any })).rejects.toMatchObject({ code: 'REMOTE_REFUSED' });
    await expect(f.fetch(new URL(`http://[::1]:${port}/pic`), { maxBytes: 10, refuse: any })).rejects.toMatchObject({ code: 'REMOTE_REFUSED' });
    expect(hits).toEqual([]);
  });

  it('with the guard opened for the test: reads a body, follows a redirect, caps the size, maps a 404', async () => {
    hits = [];
    const f = new FetchRemoteFiles(askPublic({ request: httpRequest as never, allow: () => true }));
    expect([...(await f.fetch(at('/pic'), { maxBytes: 10, refuse: any }))]).toEqual([9, 8, 7, 6]);
    expect([...(await f.fetch(at('/hop'), { maxBytes: 10, refuse: any }))]).toEqual([9, 8, 7, 6]);
    await expect(f.fetch(at('/big'), { maxBytes: 10, refuse: any })).rejects.toMatchObject({ code: 'REMOTE_TOO_LARGE' });
    await expect(f.fetch(at('/gone'), { maxBytes: 10, refuse: any })).rejects.toMatchObject({ code: 'REMOTE_REFUSED', message: 'answered 404' });
    expect(hits).toEqual(['/pic', '/hop', '/pic', '/big', '/gone']);
  });

  it('a name that does not exist is REFUSED; a port nothing listens on is UNAVAILABLE', async () => {
    const f = new FetchRemoteFiles(askPublic({ request: httpRequest as never, allow: () => true }));
    await expect(f.fetch(new URL('http://no-such-host.invalid/x.png'), { maxBytes: 10, refuse: any })).rejects.toMatchObject({ code: 'REMOTE_REFUSED' });
    await expect(f.fetch(new URL('http://localhost:1/x.png'), { maxBytes: 10, refuse: any })).rejects.toMatchObject({ code: 'REMOTE_UNAVAILABLE' });
  });
});
