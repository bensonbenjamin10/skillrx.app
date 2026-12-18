import { createHash, createHmac } from 'node:crypto';

/**
 * AWS Signature Version 4 for S3-compatible stores (header auth), by hand so no vendor SDK enters the tree:
 * https://docs.aws.amazon.com/AmazonS3/latest/API/sig-v4-header-based-auth.html. Every header given is signed.
 */
export interface SignInput {
  method: string;
  url: URL;
  /** Lower-case names. `host`, `x-amz-date` and `x-amz-content-sha256` are added. */
  headers: Record<string, string>;
  payloadSha256: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  now: Date;
}

export const sha256Hex = (data: Uint8Array | string): string => createHash('sha256').update(data).digest('hex');
const hmac = (key: Buffer | string, data: string): Buffer => createHmac('sha256', key).update(data).digest();

/** RFC 3986 encoding as SigV4 wants it: everything but unreserved characters, and `/` kept in a path. */
const encode = (s: string, keepSlash: boolean): string => {
  const e = encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  // Not a `/$^/` no-op pattern: it matches an empty string, which turned an empty value (`?cors`) into `/`.
  return keepSlash ? e.replace(/%2F/g, '/') : e;
};

const amzDateOf = (now: Date): string => now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** The canonical query string: every name and value encoded, sorted by name then value. */
const canonicalQuery = (params: URLSearchParams): string =>
  [...params.entries()]
    .map(([k, v]) => [encode(k, false), encode(v, false)] as const)
    .sort(([a, x], [b, y]) => (a === b ? (x < y ? -1 : 1) : a < b ? -1 : 1))
    .map(([k, v]) => `${k}=${v}`)
    .join('&');

/** The hex signature of a canonical request, and its credential scope. */
function signatureOf(canonical: string, amzDate: string, region: string, secretAccessKey: string): { scope: string; signature: string } {
  const day = amzDate.slice(0, 8);
  const scope = `${day}/${region}/s3/aws4_request`;
  const toSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonical)].join('\n');
  const key = hmac(hmac(hmac(hmac(`AWS4${secretAccessKey}`, day), region), 's3'), 'aws4_request');
  return { scope, signature: createHmac('sha256', key).update(toSign).digest('hex') };
}

const canonicalPath = (url: URL): string => encode(decodeURIComponent(url.pathname), true);

/** The request's headers with `authorization` and the signing headers added. */
export function signV4(i: SignInput): Record<string, string> {
  const amzDate = amzDateOf(i.now);
  const headers: Record<string, string> = { ...i.headers, host: i.url.host, 'x-amz-date': amzDate, 'x-amz-content-sha256': i.payloadSha256 };
  const names = Object.keys(headers).map((k) => k.toLowerCase()).sort();
  const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v.trim().replace(/\s+/g, ' ')]));
  const canonical = [i.method, canonicalPath(i.url), canonicalQuery(i.url.searchParams), names.map((n) => `${n}:${lower[n]}\n`).join(''), names.join(';'), i.payloadSha256].join('\n');
  const { scope, signature } = signatureOf(canonical, amzDate, i.region, i.secretAccessKey);
  return { ...headers, authorization: `AWS4-HMAC-SHA256 Credential=${i.accessKeyId}/${scope}, SignedHeaders=${names.join(';')}, Signature=${signature}` };
}

export interface PresignInput {
  url: URL;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  now: Date;
  /** Seconds the link works for: 1 to 604,800 (7 days, SigV4's ceiling). */
  expiresInSec: number;
}

/**
 * A presigned GET (SigV4 in the query string, only `host` signed, payload `UNSIGNED-PAYLOAD`):
 * https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-query-string-auth.html. Anyone holding the link may GET the
 * object (with Range) until it expires, and nothing else: the method and the key are signed.
 */
export function presignGetV4(i: PresignInput): URL {
  if (!Number.isInteger(i.expiresInSec) || i.expiresInSec < 1 || i.expiresInSec > 604_800) throw new RangeError('expiresInSec must be 1 to 604800');
  const amzDate = amzDateOf(i.now);
  const url = new URL(i.url.href);
  const scope = `${amzDate.slice(0, 8)}/${i.region}/s3/aws4_request`;
  url.searchParams.set('X-Amz-Algorithm', 'AWS4-HMAC-SHA256');
  url.searchParams.set('X-Amz-Credential', `${i.accessKeyId}/${scope}`);
  url.searchParams.set('X-Amz-Date', amzDate);
  url.searchParams.set('X-Amz-Expires', String(i.expiresInSec));
  url.searchParams.set('X-Amz-SignedHeaders', 'host');
  const query = canonicalQuery(url.searchParams);
  const canonical = ['GET', canonicalPath(url), query, `host:${url.host}\n`, 'host', 'UNSIGNED-PAYLOAD'].join('\n');
  const { signature } = signatureOf(canonical, amzDate, i.region, i.secretAccessKey);
  // The query is written in its canonical encoding, so what the store re-derives is exactly what was signed.
  return new URL(`${url.origin}${canonicalPath(url)}?${query}&X-Amz-Signature=${signature}`);
}
