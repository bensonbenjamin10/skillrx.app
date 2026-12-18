import sharp from 'sharp';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryStore } from '../../../adapters/dev/memory-store.adapter';
import { SharpImages } from '../../../adapters/sharp/sharp-images.adapter';
import type { MediaRecord } from '../domain/media';
import type { MediaLibrary } from '../repository/media';
import { RemoteFileFailure, type RemoteFiles } from './media-ports';
import { MediaService } from './media.service';

const source = { origin: 'open-licence', title: 'Janeway lesions', licence: 'cc-by-4.0', credit: 'A. Author, CC BY 4.0', retrievedAt: '2026-12-12' } as const;
const actor = { doctorId: '00000000-0000-4000-8000-000000000001', traceId: 't' };
const png = (width: number, height: number, r = 200) => sharp({ create: { width, height, channels: 3, background: { r, g: 40, b: 40 } } }).png().toBuffer();

class FakeLibrary implements MediaLibrary {
  rows = new Map<string, MediaRecord>();
  async byId(id: string) { return this.rows.get(id) ?? null; }
  async bySha(sha: string) { return [...this.rows.values()].find((r) => r.sha256 === sha) ?? null; }
  async create(r: Omit<MediaRecord, 'createdAt' | 'updatedAt'>, _a: unknown, now: Date) {
    if (this.rows.has(r.id) || [...this.rows.values()].some((x) => x.sha256 === r.sha256)) return false;
    this.rows.set(r.id, { ...r, createdAt: now, updatedAt: now });
    return true;
  }
  async markReady() {}
  async markUnavailable() {}
  async recut() { return false; }
  async list() { return [...this.rows.values()]; }
  async heldPictures() { return []; }
  async heldVideos() { return []; }
}

let library: FakeLibrary;
let store: MemoryStore;
let fetched: URL[];
let remoteBytes: Buffer | RemoteFileFailure;
const remote: RemoteFiles = {
  async fetch(url) {
    fetched.push(url);
    if (remoteBytes instanceof RemoteFileFailure) throw remoteBytes;
    return remoteBytes;
  },
};
const svc = () => new MediaService(library, store, new SharpImages(), remote);

beforeEach(() => {
  library = new FakeLibrary();
  store = new MemoryStore();
  fetched = [];
});

describe('MediaService.importImage', () => {
  it('stores the original and WebP sizes, and records the picture ready', async () => {
    const bytes = await png(2400, 1600);
    const m = await svc().importImage('ie-janeway', { data: bytes.toString('base64'), source }, actor);
    expect(m).toMatchObject({ id: 'ie-janeway', kind: 'image', status: 'ready', width: 2400, height: 1600, contentType: 'image/png' });
    expect(m.variants.map((v) => [v.width, v.height])).toEqual([[640, 427], [1280, 853], [1920, 1280]]);
    expect([...store.objects.keys()].sort()).toEqual([`media/${m.sha256}/1280.webp`, `media/${m.sha256}/1920.webp`, `media/${m.sha256}/640.webp`, `media/${m.sha256}/original`]);
    expect(store.objects.get(`media/${m.sha256}/640.webp`)!.contentType).toBe('image/webp');
  });

  it('a portrait picture keeps its own width as the top size', async () => {
    const m = await svc().importImage('tall', { data: (await png(700, 1400)).toString('base64'), source }, actor);
    expect(m.variants.map((v) => v.width)).toEqual([640, 700]);
  });

  it('the same file under the same id is a retry; another file under it is CONFLICT', async () => {
    const a = (await png(1000, 800)).toString('base64');
    const first = await svc().importImage('pic', { data: a, source }, actor);
    expect(await svc().importImage('pic', { data: a, source }, actor)).toEqual(first);
    await expect(svc().importImage('pic', { data: (await png(1000, 800, 10)).toString('base64'), source }, actor)).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('the same file under a new id is CONFLICT naming the id it already has', async () => {
    const a = (await png(1000, 800)).toString('base64');
    await svc().importImage('pic', { data: a, source }, actor);
    await expect(svc().importImage('pic-2', { data: a, source }, actor)).rejects.toMatchObject({ code: 'CONFLICT', message: expect.stringContaining('"pic"') });
  });

  it('refuses a picture too small for a tablet, and bytes that are not a picture', async () => {
    await expect(svc().importImage('small', { data: (await png(600, 400)).toString('base64'), source }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(svc().importImage('junk', { data: Buffer.from('not a picture').toString('base64'), source }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    expect(store.objects.size).toBe(0);
  });

  it('a file cut short is refused as a picture, and nothing is stored', async () => {
    const jpeg = await sharp({ create: { width: 1200, height: 900, channels: 3, background: { r: 1, g: 2, b: 3 } } }).jpeg().toBuffer();
    const cut = jpeg.subarray(0, Math.floor(jpeg.length / 2));
    await expect(svc().importImage('cut', { data: cut.toString('base64'), source }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED', message: expect.stringMatching(/could not be decoded/) });
    expect(store.objects.size).toBe(0);
    expect(library.rows.size).toBe(0);
  });

  it('refuses a licence a picture cannot carry', async () => {
    const data = (await png(1000, 800)).toString('base64');
    await expect(svc().importImage('yt', { data, source: { ...source, licence: 'youtube-embed', origin: 'youtube' } }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(svc().importImage('nd', { data, source: { ...source, licence: 'cc-by-nd-4.0', origin: 'redrawn', redrawnFrom: 'Fig. 1' } }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
  });

  it('imports by url from any public web address the content head gives (ADR-0024)', async () => {
    remoteBytes = await png(1000, 800);
    await svc().importImage('wiki', { url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/x.png', source }, actor);
    remoteBytes = await png(1100, 800);
    const pmc = await svc().importImage('pmc', { url: 'https://pmc-oa-opendata.s3.amazonaws.com/PMC13539402.1/cureus-0018-00000113921-i06.webp', source }, actor);
    expect(pmc).toMatchObject({ sha256: expect.stringMatching(/^[0-9a-f]{64}$/), width: 1100, height: 800 });
    remoteBytes = await png(1200, 800);
    await svc().importImage('journal', { url: 'https://www.cureus.com/figures/123/x.png', source }, actor);
    remoteBytes = await png(1300, 800);
    await svc().importImage('bucket', { url: 'https://other-bucket.s3.amazonaws.com/x.png', source }, actor);
    expect(fetched.map((u) => u.hostname)).toEqual(['upload.wikimedia.org', 'pmc-oa-opendata.s3.amazonaws.com', 'www.cureus.com', 'other-bucket.s3.amazonaws.com']);
  });

  it('never fetches an address that is not a public web address, and says why', async () => {
    remoteBytes = await png(1000, 800);
    for (const url of [
      'https://127.0.0.1/x.png', 'https://[::1]/x.png', 'https://169.254.169.254/latest/meta-data', 'https://2130706433/x.png', 'https://0x7f.1/x.png',
      'https://localhost/x.png', 'https://core/x.png', 'https://core.railway.internal/x.png', 'https://printer.local/x.png', 'https://localhost./x.png',
      'https://example.com:8443/x.png', 'https://user:pass@example.com/x.png',
    ])
      await expect(svc().importImage('no', { url, source }, actor), url).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    expect(fetched).toHaveLength(0);
  });

  it('hands the adapter the same rule for every redirect; a source the adapter refuses is VALIDATION_FAILED with its reason', async () => {
    let asked: ((u: URL) => string | null) | undefined;
    const spy: RemoteFiles = { fetch: async (_u, o) => { asked = o.refuse; throw new RemoteFileFailure('REMOTE_REFUSED', 'internal.example.org is not a public address'); } };
    const s = new MediaService(library, store, new SharpImages(), spy);
    await expect(s.importImage('r', { url: 'https://example.org/x.png', source }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'url', message: expect.stringContaining('is not a public address') }] });
    expect(asked!(new URL('https://example.org/y.png'))).toBeNull();
    expect(asked!(new URL('http://example.org/y.png'))).toMatch(/https/);
    expect(asked!(new URL('https://10.0.0.8/y.png'))).toMatch(/name/);
  });

  it('a source that does not answer is DEPENDENCY_UNAVAILABLE; one too large is VALIDATION_FAILED', async () => {
    remoteBytes = new RemoteFileFailure('REMOTE_UNAVAILABLE', 'answered 503');
    await expect(svc().importImage('w', { url: 'https://upload.wikimedia.org/x.png', source }, actor)).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    remoteBytes = new RemoteFileFailure('REMOTE_TOO_LARGE', 'larger than allowed');
    await expect(svc().importImage('w', { url: 'https://upload.wikimedia.org/x.png', source }, actor)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
  });

  it('without a bucket, imports answer DEPENDENCY_UNAVAILABLE', async () => {
    const none = new MediaService(library, null, new SharpImages(), remote);
    await expect(none.importImage('x', { data: (await png(1000, 800)).toString('base64'), source }, actor)).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
  });

  it('a bucket failure is DEPENDENCY_UNAVAILABLE and records nothing', async () => {
    store.put = async () => { throw new Error('down'); };
    await expect(svc().importImage('x', { data: (await png(1000, 800)).toString('base64'), source }, actor)).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(library.rows.size).toBe(0);
  });
});

describe('MediaService.variant', () => {
  it('serves only a stored size of a ready picture', async () => {
    const m = await svc().importImage('pic', { data: (await png(1000, 800)).toString('base64'), source }, actor);
    expect((await svc().variant(m.sha256, 640))!.contentType).toBe('image/webp');
    expect(await svc().variant(m.sha256, 1280)).toBeNull();
    expect(await svc().variant('c'.repeat(64), 640)).toBeNull();
    expect(await svc().variant('../etc', 640)).toBeNull();
  });
});
