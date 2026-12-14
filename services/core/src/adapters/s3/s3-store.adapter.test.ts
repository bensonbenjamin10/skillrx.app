import { describe, expect, it } from 'vitest';
import { S3Store } from './s3-store.adapter';

const cfg = { endpoint: 'https://t3.storageapi.dev', bucket: 'media-abc', region: 'auto', accessKeyId: 'AK', secretAccessKey: 'SK', urlStyle: 'virtual-host' as const };

describe('S3Store', () => {
  it('addresses the bucket by host or by path', () => {
    expect(new S3Store(cfg).urlOf('media/x/640.webp').href).toBe('https://media-abc.t3.storageapi.dev/media/x/640.webp');
    expect(new S3Store({ ...cfg, urlStyle: 'path' }).urlOf('media/x/original').href).toBe('https://t3.storageapi.dev/media-abc/media/x/original');
  });

  it('PUTs signed bytes with their type, and GETs them back; a missing key is null', async () => {
    const seen: Array<{ url: string; init: RequestInit }> = [];
    const objects = new Map<string, { body: Uint8Array; type: string }>();
    const fake = (async (u: URL, init: RequestInit) => {
      seen.push({ url: String(u), init });
      if (init.method === 'PUT') {
        objects.set(String(u), { body: init.body as Uint8Array, type: (init.headers as Record<string, string>)['content-type']! });
        return new Response(null, { status: 200 });
      }
      const o = objects.get(String(u));
      return o ? new Response(o.body, { headers: { 'content-type': o.type } }) : new Response('<NoSuchKey/>', { status: 404 });
    }) as unknown as typeof fetch;
    const s = new S3Store(cfg, fake, () => new Date('2026-12-12T00:00:00Z'));
    await s.put('media/a/original', new Uint8Array([1, 2]), 'image/png');
    const headers = seen[0]!.init.headers as Record<string, string>;
    expect(headers.authorization).toMatch(/^AWS4-HMAC-SHA256 Credential=AK\/20261212\/auto\/s3\/aws4_request, SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/);
    expect(headers.host).toBeUndefined();
    expect(await s.get('media/a/original')).toEqual({ bytes: new Uint8Array([1, 2]), contentType: 'image/png' });
    expect(await s.get('media/b/original')).toBeNull();
  });

  it('DELETEs a signed key; a 404 is already gone; a 403 is REJECTED', async () => {
    const seen: Array<{ url: string; init: RequestInit }> = [];
    const answer = (n: number) => (async (u: URL, init: RequestInit) => (seen.push({ url: String(u), init }), new Response(null, { status: n }))) as unknown as typeof fetch;
    await new S3Store(cfg, answer(204), () => new Date('2026-12-12T00:00:00Z')).delete('listen/abc.mp3');
    expect([seen[0]!.url, seen[0]!.init.method]).toEqual(['https://media-abc.t3.storageapi.dev/listen/abc.mp3', 'DELETE']);
    expect((seen[0]!.init.headers as Record<string, string>).authorization).toMatch(/^AWS4-HMAC-SHA256 Credential=AK\/20261212\/auto\/s3\/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/);
    await expect(new S3Store(cfg, answer(404)).delete('k')).resolves.toBeUndefined();
    await expect(new S3Store(cfg, answer(403)).delete('k')).rejects.toMatchObject({ code: 'STORAGE_REJECTED' });
  });

  it('signs a GET link for a key, by host or by path, without calling the store', async () => {
    const none = (async () => {
      throw new Error('a presign makes no call');
    }) as unknown as typeof fetch;
    const at = () => new Date('2026-12-14T10:00:00Z');
    const link = new URL(await new S3Store(cfg, none, at).signedGetUrl('listen/abc/0f.mp3', 3600));
    expect(`${link.origin}${link.pathname}`).toBe('https://media-abc.t3.storageapi.dev/listen/abc/0f.mp3');
    expect(Object.fromEntries([...link.searchParams].filter(([k]) => k !== 'X-Amz-Signature'))).toEqual({
      'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
      'X-Amz-Credential': 'AK/20261214/auto/s3/aws4_request',
      'X-Amz-Date': '20261214T100000Z',
      'X-Amz-Expires': '3600',
      'X-Amz-SignedHeaders': 'host',
    });
    expect(link.searchParams.get('X-Amz-Signature')).toMatch(/^[0-9a-f]{64}$/);
    const byPath = new URL(await new S3Store({ ...cfg, urlStyle: 'path' }, none, at).signedGetUrl('listen/abc/0f.mp3', 60));
    expect(`${byPath.origin}${byPath.pathname}`).toBe('https://t3.storageapi.dev/media-abc/listen/abc/0f.mp3');
  });

  it('a 403 is REJECTED; a 503 and a network error are UNAVAILABLE', async () => {
    const status = (n: number) => (async () => new Response('x', { status: n })) as unknown as typeof fetch;
    await expect(new S3Store(cfg, status(403)).put('k', new Uint8Array(), 'image/png')).rejects.toMatchObject({ code: 'STORAGE_REJECTED' });
    await expect(new S3Store(cfg, status(503)).get('k')).rejects.toMatchObject({ code: 'STORAGE_UNAVAILABLE' });
    const down = (async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch;
    await expect(new S3Store(cfg, down).get('k')).rejects.toMatchObject({ code: 'STORAGE_UNAVAILABLE' });
  });
});
