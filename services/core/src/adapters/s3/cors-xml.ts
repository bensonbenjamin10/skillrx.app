import { createHash } from 'node:crypto';
import type { CorsRule } from '../../modules/content';

/**
 * S3's bucket CORS configuration as XML, by hand (no XML library): PutBucketCors's body and GetBucketCors's answer.
 * https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutBucketCors.html
 */

const escape = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const unescape = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

/** The PutBucketCors body for one rule, in the element order of S3's schema. */
export function corsXml(rule: CorsRule): string {
  const many = (tag: string, values: string[]) => values.map((v) => `<${tag}>${escape(v)}</${tag}>`).join('');
  return (
    '<?xml version="1.0" encoding="UTF-8"?>' +
    '<CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><CORSRule>' +
    many('AllowedHeader', rule.allowedHeaders) +
    many('AllowedMethod', rule.allowedMethods) +
    many('AllowedOrigin', rule.allowedOrigins) +
    many('ExposeHeader', rule.exposeHeaders) +
    `<MaxAgeSeconds>${rule.maxAgeSeconds}</MaxAgeSeconds>` +
    '</CORSRule></CORSConfiguration>'
  );
}

/** Every value of `<tag>` in `xml` (namespace prefixes tolerated, whitespace trimmed). */
const valuesOf = (xml: string, tag: string): string[] =>
  [...xml.matchAll(new RegExp(`<(?:\\w+:)?${tag}>([\\s\\S]*?)</(?:\\w+:)?${tag}>`, 'g'))].map((m) => unescape(m[1]!.trim()));

/** The rules of a GetBucketCors answer (an `ID` is ignored); a body with none is []. */
export function parseCorsXml(xml: string): CorsRule[] {
  return valuesOf(xml, 'CORSRule').map((r) => {
    const age = valuesOf(r, 'MaxAgeSeconds')[0];
    return {
      allowedOrigins: valuesOf(r, 'AllowedOrigin'),
      allowedMethods: valuesOf(r, 'AllowedMethod'),
      allowedHeaders: valuesOf(r, 'AllowedHeader'),
      exposeHeaders: valuesOf(r, 'ExposeHeader'),
      maxAgeSeconds: age === undefined ? Number.NaN : Number(age),
    };
  });
}

/** A rule in a comparable shape: lists as sorted sets; methods upper-case; header names lower-case (S3 matches them so). */
const norm = (r: CorsRule) => {
  const set = (xs: string[], f: (s: string) => string) => [...new Set(xs.map(f))].sort().join('\n');
  return [set(r.allowedOrigins, (s) => s), set(r.allowedMethods, (s) => s.toUpperCase()), set(r.allowedHeaders, (s) => s.toLowerCase()), set(r.exposeHeaders, (s) => s.toLowerCase()), String(r.maxAgeSeconds)].join('|');
};

/** True when the bucket's configuration is exactly `wanted` (one rule, the same sets): nothing to write. */
export const corsMatches = (current: CorsRule[], wanted: CorsRule): boolean => current.length === 1 && norm(current[0]!) === norm(wanted);

/** Content-MD5: the base64 MD5 of the body, which S3 requires on PutBucketCors (RFC 1864). */
export const contentMd5 = (body: string): string => createHash('md5').update(body, 'utf8').digest('base64');
