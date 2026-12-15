/**
 * The media bucket's CORS rule and the reading of a range probe (R1-182, ADR-0028 addendum). Pure: the boot check
 * (service/bucket-check.service.ts) feeds them this server's own env, so each environment's bucket gets that
 * environment's origins and production needs no extra step.
 */

/** One CORS rule, as S3's PutBucketCors takes it. Core owns the bucket's CORS configuration whole: this is its only rule. */
export interface CorsRule {
  allowedOrigins: string[];
  allowedMethods: string[];
  allowedHeaders: string[];
  exposeHeaders: string[];
  maxAgeSeconds: number;
}

/** What a ranged GET of an object answered (`Range: bytes=0-1`). Never the link itself: it carries a signature. */
export interface RangeAnswer {
  status: number;
  contentRange: string | null;
  acceptRanges: string | null;
  /** The `Access-Control-Allow-Origin` the bucket sent for the probe's `Origin`; null when it sent none. */
  allowOrigin: string | null;
}

/** What Listen's web player needs: GET and HEAD with a Range header, and the headers a seek and a cache read back. */
export const MEDIA_CORS = {
  allowedMethods: ['GET', 'HEAD'],
  allowedHeaders: ['Range'],
  exposeHeaders: ['Content-Range', 'Accept-Ranges', 'Content-Length', 'Content-Type', 'ETag'],
  maxAgeSeconds: 3600,
} as const;

/**
 * The learner web origins: CORS_ORIGINS (comma-separated) and LEARNER_WEB_URL, each reduced to its origin, https only,
 * never a wildcard or `null`, deduplicated and sorted (so a reordered env writes nothing). Anything else is dropped.
 */
export function mediaOrigins(corsOrigins: string, learnerWebUrl: string | undefined): string[] {
  const out = new Set<string>();
  for (const raw of [...corsOrigins.split(','), learnerWebUrl ?? '']) {
    const s = raw.trim();
    if (!s || s.includes('*')) continue;
    let url: URL;
    try {
      url = new URL(s);
    } catch {
      continue;
    }
    if (url.protocol !== 'https:' || url.username || url.password || !url.hostname) continue;
    out.add(url.origin);
  }
  return [...out].sort();
}

/** The whole rule for these origins; null when there are none (an empty rule would only remove the bucket's CORS). */
export function mediaCorsRule(corsOrigins: string, learnerWebUrl: string | undefined): CorsRule | null {
  const allowedOrigins = mediaOrigins(corsOrigins, learnerWebUrl);
  if (!allowedOrigins.length) return null;
  return {
    allowedOrigins,
    allowedMethods: [...MEDIA_CORS.allowedMethods],
    allowedHeaders: [...MEDIA_CORS.allowedHeaders],
    exposeHeaders: [...MEDIA_CORS.exposeHeaders],
    maxAgeSeconds: MEDIA_CORS.maxAgeSeconds,
  };
}

/**
 * A probe passes only on 206 with `Content-Range: bytes 0-1/<size>`: a 200 means the bucket ignored Range (the web
 * player could not seek), a 403 that it refused the presigned link.
 */
export const rangeOk = (a: RangeAnswer): boolean => a.status === 206 && /^bytes 0-1\/(\d+|\*)$/i.test(a.contentRange?.trim() ?? '');
