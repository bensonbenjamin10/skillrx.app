import { type BucketSetup, type CorsOutcome, type CorsRule, type ObjectStore, type RangeAnswer, StorageFailure, type StoredObject } from '../../modules/content';
import { contentMd5, corsMatches, corsXml, parseCorsXml } from './cors-xml';
import { presignGetV4, sha256Hex, signV4 } from './sigv4';

/**
 * An S3-compatible bucket over its REST API (fetch + SigV4, no SDK): Railway's buckets today, R2 or S3 by changing
 * STORAGE_S3_* only. PUT, GET and DELETE Object: https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html;
 * presigned GET links: https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-query-string-auth.html; the bucket's CORS
 * rule (Get/PutBucketCors) and a ranged GET probe for Listen's web player (R1-182).
 */
export interface S3Config {
  endpoint: string;
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** `virtual-host`: https://<bucket>.<endpoint host>/<key>; `path`: https://<endpoint host>/<bucket>/<key>. */
  urlStyle: 'virtual-host' | 'path';
}

const TIMEOUT_MS = 20_000;
/** Bucket setup runs at boot in the background: each call gets this long. */
const SETUP_TIMEOUT_MS = 10_000;

export class S3Store implements ObjectStore, BucketSetup {
  constructor(
    private readonly cfg: S3Config,
    private readonly fetchImpl: typeof fetch = fetch,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  urlOf(key: string): URL {
    const base = new URL(this.cfg.endpoint);
    const path = key.split('/').map(encodeURIComponent).join('/');
    return this.cfg.urlStyle === 'path' ? new URL(`${base.origin}/${this.cfg.bucket}/${path}`) : new URL(`${base.protocol}//${this.cfg.bucket}.${base.host}/${path}`);
  }

  async put(key: string, bytes: Uint8Array, contentType: string): Promise<void> {
    const res = await this.send('PUT', key, bytes, { 'content-type': contentType });
    if (!res.ok) throw this.failure('PUT', res.status);
  }

  async get(key: string): Promise<StoredObject | null> {
    const res = await this.send('GET', key, undefined, {});
    if (res.status === 404) return null;
    if (!res.ok) throw this.failure('GET', res.status);
    return { bytes: new Uint8Array(await res.arrayBuffer()), contentType: res.headers.get('content-type') ?? 'application/octet-stream' };
  }

  /** DELETE Object: S3 answers 204 whether or not the key was there; 404 counts as deleted too. */
  async delete(key: string): Promise<void> {
    const res = await this.send('DELETE', key, undefined, {});
    if (!res.ok && res.status !== 404) throw this.failure('DELETE', res.status);
  }

  /** A presigned GET link (SigV4 in the query; signed here, no call to the store). */
  async signedGetUrl(key: string, expiresInSec: number): Promise<string> {
    return presignGetV4({ url: this.urlOf(key), region: this.cfg.region, accessKeyId: this.cfg.accessKeyId, secretAccessKey: this.cfg.secretAccessKey, now: this.clock(), expiresInSec }).href;
  }

  /** The bucket itself with a subresource, e.g. `?cors`: https://<bucket>.<host>/?cors or https://<host>/<bucket>?cors. */
  bucketUrlOf(subresource: string): URL {
    const base = new URL(this.cfg.endpoint);
    return new URL(this.cfg.urlStyle === 'path' ? `${base.origin}/${this.cfg.bucket}?${subresource}` : `${base.protocol}//${this.cfg.bucket}.${base.host}/?${subresource}`);
  }

  /**
   * GetBucketCors, then PutBucketCors only when the bucket's configuration is not exactly `rule` (idempotent: a restart
   * writes nothing). No configuration yet is a 404 (NoSuchCORSConfiguration). The PUT carries Content-MD5, which S3
   * requires on this call, and is signed with it. A store without these calls (501 NotImplemented) is
   * STORAGE_CORS_UNSUPPORTED, not an outage. `replaced` counts the rules the PUT overwrote, so a wipe of a rule set in
   * the store's dashboard shows in the log.
   */
  async ensureCors(rule: CorsRule): Promise<CorsOutcome> {
    const url = this.bucketUrlOf('cors');
    const got = await this.sendTo(url, 'GET', undefined, {}, SETUP_TIMEOUT_MS);
    if (got.status !== 404 && !got.ok) throw await this.corsFailure('GetBucketCors', got);
    const current = got.status === 404 ? [] : parseCorsXml(await got.text());
    if (got.status === 404) await got.body?.cancel();
    if (corsMatches(current, rule)) return { done: 'matched', replaced: 0 };
    const body = corsXml(rule);
    const put = await this.sendTo(url, 'PUT', new TextEncoder().encode(body), { 'content-md5': contentMd5(body), 'content-type': 'application/xml' }, SETUP_TIMEOUT_MS);
    if (!put.ok) throw await this.corsFailure('PutBucketCors', put);
    await put.body?.cancel();
    return { done: 'set', replaced: current.length };
  }

  /** A refused bucket CORS call: 501, or an error body whose code is NotImplemented, means the store lacks the call. */
  private async corsFailure(call: string, res: Response): Promise<StorageFailure> {
    const text = await res.text().catch(() => '');
    if (res.status === 501 || /<Code>\s*NotImplemented\s*<\/Code>/.test(text)) return new StorageFailure('STORAGE_CORS_UNSUPPORTED', `${call} answered ${res.status}`);
    return this.failure(call, res.status);
  }

  /** A browser's first seek: a presigned GET of `key` with `Range: bytes=0-1` (and `Origin`). The body is not read. */
  async rangeProbe(key: string, origin: string | null): Promise<RangeAnswer> {
    const link = await this.signedGetUrl(key, 60);
    let res: Response;
    try {
      res = await this.fetchImpl(link, { method: 'GET', headers: { range: 'bytes=0-1', ...(origin ? { origin } : {}) }, signal: AbortSignal.timeout(SETUP_TIMEOUT_MS) });
    } catch (e) {
      throw new StorageFailure('STORAGE_UNAVAILABLE', `ranged GET failed: ${(e as Error).name}`);
    }
    await res.body?.cancel();
    const h = (n: string) => res.headers.get(n);
    return { status: res.status, contentRange: h('content-range'), acceptRanges: h('accept-ranges'), allowOrigin: h('access-control-allow-origin') };
  }

  private send(method: 'GET' | 'PUT' | 'DELETE', key: string, body: Uint8Array | undefined, headers: Record<string, string>): Promise<Response> {
    return this.sendTo(this.urlOf(key), method, body, headers, TIMEOUT_MS);
  }

  private async sendTo(url: URL, method: 'GET' | 'PUT' | 'DELETE', body: Uint8Array | undefined, headers: Record<string, string>, timeoutMs: number): Promise<Response> {
    const signed = signV4({ method, url, headers, payloadSha256: sha256Hex(body ?? ''), region: this.cfg.region, accessKeyId: this.cfg.accessKeyId, secretAccessKey: this.cfg.secretAccessKey, now: this.clock() });
    const { host: _host, ...sendHeaders } = signed;
    try {
      return await this.fetchImpl(url, { method, headers: sendHeaders, body, signal: AbortSignal.timeout(timeoutMs) });
    } catch (e) {
      throw new StorageFailure('STORAGE_UNAVAILABLE', `${method} failed: ${(e as Error).name}`);
    }
  }

  private failure(method: string, status: number): StorageFailure {
    return new StorageFailure(status >= 500 || status === 429 ? 'STORAGE_UNAVAILABLE' : 'STORAGE_REJECTED', `${method} answered ${status}`);
  }
}
