import { describe, expect, it } from 'vitest';
import { contentMd5, corsXml } from './cors-xml';
import { S3Store } from './s3-store.adapter';
import { sha256Hex } from './sigv4';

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

describe('S3Store bucket setup (R1-182)', () => {
  const rule = { allowedOrigins: ['https://app.skillrx.app'], allowedMethods: ['GET', 'HEAD'], allowedHeaders: ['Range'], exposeHeaders: ['Content-Range', 'ETag'], maxAgeSeconds: 3600 };
  const at = () => new Date('2026-12-15T00:00:00Z');
  type Seen = { url: string; init: RequestInit };
  const bucket = (answers: Response[]) => {
    const seen: Seen[] = [];
    const fake = (async (u: URL | string, init: RequestInit) => (seen.push({ url: String(u), init }), answers.shift()!)) as unknown as typeof fetch;
    return { seen, fake };
  };

  it('addresses the bucket subresource by host or by path', () => {
    expect(new S3Store(cfg).bucketUrlOf('cors').href).toBe('https://media-abc.t3.storageapi.dev/?cors');
    expect(new S3Store({ ...cfg, urlStyle: 'path' }).bucketUrlOf('cors').href).toBe('https://t3.storageapi.dev/media-abc?cors');
  });

  it('no configuration yet (404): PUTs the rule with its Content-MD5 and XML type, both signed', async () => {
    const { seen, fake } = bucket([new Response('<Error><Code>NoSuchCORSConfiguration</Code></Error>', { status: 404 }), new Response(null, { status: 200 })]);
    expect(await new S3Store(cfg, fake, at).ensureCors(rule)).toEqual({ done: 'set', replaced: 0 });
    expect(seen.map((s) => [s.init.method, s.url])).toEqual([
      ['GET', 'https://media-abc.t3.storageapi.dev/?cors'],
      ['PUT', 'https://media-abc.t3.storageapi.dev/?cors'],
    ]);
    const put = seen[1]!.init;
    const body = new TextDecoder().decode(put.body as Uint8Array);
    expect(body).toBe(corsXml(rule));
    const headers = put.headers as Record<string, string>;
    expect(headers['content-md5']).toBe(contentMd5(body));
    expect(headers['content-type']).toBe('application/xml');
    expect(headers['x-amz-content-sha256']).toBe(sha256Hex(body));
    expect(headers.authorization).toMatch(/SignedHeaders=content-md5;content-type;host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/);
  });

  it('the same rule already there: reads it and writes nothing (idempotent)', async () => {
    const echoed = corsXml({ ...rule, allowedHeaders: ['range'], exposeHeaders: ['ETag', 'Content-Range'] });
    const { seen, fake } = bucket([new Response(echoed, { status: 200 })]);
    expect(await new S3Store(cfg, fake, at).ensureCors(rule)).toEqual({ done: 'matched', replaced: 0 });
    expect(seen).toHaveLength(1);
  });

  it('a different rule is replaced and counted (a dashboard rule does not survive); refusals are typed', async () => {
    const other = corsXml({ ...rule, allowedOrigins: ['https://old.example'] });
    const a = bucket([new Response(other), new Response(null, { status: 200 })]);
    expect(await new S3Store(cfg, a.fake, at).ensureCors(rule)).toEqual({ done: 'set', replaced: 1 });
    expect(a.seen[1]!.init.method).toBe('PUT');
    await expect(new S3Store(cfg, bucket([new Response('x', { status: 403 })]).fake, at).ensureCors(rule)).rejects.toMatchObject({ code: 'STORAGE_REJECTED', message: 'GetBucketCors answered 403' });
    await expect(new S3Store(cfg, bucket([new Response(null, { status: 404 }), new Response('x', { status: 400 })]).fake, at).ensureCors(rule)).rejects.toMatchObject({ code: 'STORAGE_REJECTED', message: 'PutBucketCors answered 400' });
    await expect(new S3Store(cfg, bucket([new Response('x', { status: 503 })]).fake, at).ensureCors(rule)).rejects.toMatchObject({ code: 'STORAGE_UNAVAILABLE' });
  });

  it('a store without the CORS calls (501, or a NotImplemented error) is CORS_UNSUPPORTED, not an outage', async () => {
    await expect(new S3Store(cfg, bucket([new Response('x', { status: 501 })]).fake, at).ensureCors(rule)).rejects.toMatchObject({ code: 'STORAGE_CORS_UNSUPPORTED', message: 'GetBucketCors answered 501' });
    const notImpl = '<Error><Code>NotImplemented</Code><Message>A header you provided implies functionality that is not implemented</Message></Error>';
    await expect(new S3Store(cfg, bucket([new Response(null, { status: 404 }), new Response(notImpl, { status: 400 })]).fake, at).ensureCors(rule)).rejects.toMatchObject({ code: 'STORAGE_CORS_UNSUPPORTED', message: 'PutBucketCors answered 400' });
  });

  it('range probe: a presigned GET with Range and Origin; answers 206, 200 and 403 as they came', async () => {
    const partial = new Response(new Uint8Array([0xff, 0xfb]), {
      status: 206,
      headers: { 'content-range': 'bytes 0-1/48213', 'accept-ranges': 'bytes', 'access-control-allow-origin': 'https://app.skillrx.app' },
    });
    const { seen, fake } = bucket([partial, new Response('whole', { status: 200 }), new Response('<AccessDenied/>', { status: 403 })]);
    const s = new S3Store(cfg, fake, at);
    expect(await s.rangeProbe('listen/k.t.mp3', 'https://app.skillrx.app')).toEqual({ status: 206, contentRange: 'bytes 0-1/48213', acceptRanges: 'bytes', allowOrigin: 'https://app.skillrx.app' });
    const link = new URL(seen[0]!.url);
    expect(`${link.origin}${link.pathname}`).toBe('https://media-abc.t3.storageapi.dev/listen/k.t.mp3');
    expect(link.searchParams.get('X-Amz-Expires')).toBe('60');
    expect(seen[0]!.init.headers).toEqual({ range: 'bytes=0-1', origin: 'https://app.skillrx.app' });
    expect(await s.rangeProbe('listen/k.t.mp3', null)).toMatchObject({ status: 200, contentRange: null });
    expect(seen[1]!.init.headers).toEqual({ range: 'bytes=0-1' });
    expect(await s.rangeProbe('listen/k.t.mp3', null)).toMatchObject({ status: 403, allowOrigin: null });
    const down = (async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch;
    await expect(new S3Store(cfg, down, at).rangeProbe('k', null)).rejects.toMatchObject({ code: 'STORAGE_UNAVAILABLE' });
  });
});
