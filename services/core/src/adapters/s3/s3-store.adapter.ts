import { type ObjectStore, StorageFailure, type StoredObject } from '../../modules/content';
import { presignGetV4, sha256Hex, signV4 } from './sigv4';

/**
 * An S3-compatible bucket over its REST API (fetch + SigV4, no SDK): Railway's buckets today, R2 or S3 by changing
 * STORAGE_S3_* only. PUT, GET and DELETE Object: https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html;
 * presigned GET links: https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-query-string-auth.html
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

export class S3Store implements ObjectStore {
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

  private async send(method: 'GET' | 'PUT' | 'DELETE', key: string, body: Uint8Array | undefined, headers: Record<string, string>): Promise<Response> {
    const url = this.urlOf(key);
    const signed = signV4({ method, url, headers, payloadSha256: sha256Hex(body ?? ''), region: this.cfg.region, accessKeyId: this.cfg.accessKeyId, secretAccessKey: this.cfg.secretAccessKey, now: this.clock() });
    const { host: _host, ...sendHeaders } = signed;
    try {
      return await this.fetchImpl(url, { method, headers: sendHeaders, body, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (e) {
      throw new StorageFailure('STORAGE_UNAVAILABLE', `${method} failed: ${(e as Error).name}`);
    }
  }

  private failure(method: string, status: number): StorageFailure {
    return new StorageFailure(status >= 500 || status === 429 ? 'STORAGE_UNAVAILABLE' : 'STORAGE_REJECTED', `${method} answered ${status}`);
  }
}
