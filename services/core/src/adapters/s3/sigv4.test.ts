import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { presignGetV4, sha256Hex, signV4 } from './sigv4';

describe('signV4', () => {
  it('matches the S3 documentation example (GET Object with a Range header)', () => {
    // https://docs.aws.amazon.com/AmazonS3/latest/API/sig-v4-header-based-auth.html, "Example: GET Object".
    const h = signV4({
      method: 'GET',
      url: new URL('https://examplebucket.s3.amazonaws.com/test.txt'),
      headers: { range: 'bytes=0-9' },
      payloadSha256: sha256Hex(''),
      region: 'us-east-1',
      accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
      secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      now: new Date('2013-05-24T00:00:00Z'),
    });
    expect(h.authorization).toBe(
      'AWS4-HMAC-SHA256 Credential=AKIAIOSFODNN7EXAMPLE/20130524/us-east-1/s3/aws4_request, SignedHeaders=host;range;x-amz-content-sha256;x-amz-date, Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41',
    );
  });

  it('matches the S3 documentation example (PUT Object)', () => {
    const body = 'Welcome to Amazon S3.';
    const h = signV4({
      method: 'PUT',
      url: new URL('https://examplebucket.s3.amazonaws.com/test$file.text'),
      headers: { date: 'Fri, 24 May 2013 00:00:00 GMT', 'x-amz-storage-class': 'REDUCED_REDUNDANCY' },
      payloadSha256: sha256Hex(body),
      region: 'us-east-1',
      accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
      secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      now: new Date('2013-05-24T00:00:00Z'),
    });
    expect(h.authorization).toContain('Signature=98ad721746da40c64f1a55b78f14c238d841ea1380cd77a1b5971af0ece108bd');
  });

  it('signs a bucket subresource (?lifecycle, as ?cors) from the canonical request in the S3 documentation', () => {
    // "Example: GET Bucket Lifecycle": its canonical request (query `lifecycle=`) hashes to the documented
    // 9766c798…95ca; the signature is that string-to-sign under the documented key, derived here independently.
    const h = signV4({
      method: 'GET',
      url: new URL('https://examplebucket.s3.amazonaws.com/?lifecycle'),
      headers: {},
      payloadSha256: sha256Hex(''),
      region: 'us-east-1',
      accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
      secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      now: new Date('2013-05-24T00:00:00Z'),
    });
    const mac = (k: Buffer | string, d: string) => createHmac('sha256', k).update(d).digest();
    const key = mac(mac(mac(mac('AWS4wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY', '20130524'), 'us-east-1'), 's3'), 'aws4_request');
    const toSign = 'AWS4-HMAC-SHA256\n20130524T000000Z\n20130524/us-east-1/s3/aws4_request\n9766c798316ff2757b517bc739a67f6213b4ab36dd5da2f94eaebf79c77395ca';
    expect(h.authorization).toBe(
      `AWS4-HMAC-SHA256 Credential=AKIAIOSFODNN7EXAMPLE/20130524/us-east-1/s3/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=${mac(key, toSign).toString('hex')}`,
    );
    // The documented signature. An empty query value once encoded as `/` here (R1-182), which a store refuses.
    expect(h.authorization).toContain('Signature=fea454ca298b7da1c68078a5d1bdbfbbe0d65c699e0f91ac7a200a0136783543');
  });
});

describe('presignGetV4', () => {
  it('matches the S3 documentation example (presigned GET Object, 86,400 seconds)', () => {
    // https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-query-string-auth.html, "An Example".
    const url = presignGetV4({
      url: new URL('https://examplebucket.s3.amazonaws.com/test.txt'),
      region: 'us-east-1',
      accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
      secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      now: new Date('2013-05-24T00:00:00Z'),
      expiresInSec: 86400,
    });
    expect(url.href).toBe(
      'https://examplebucket.s3.amazonaws.com/test.txt?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAIOSFODNN7EXAMPLE%2F20130524%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20130524T000000Z&X-Amz-Expires=86400&X-Amz-SignedHeaders=host&X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404',
    );
  });

  it('signs a key that needs encoding as the store will read it, and refuses an out-of-range life', () => {
    const base = { region: 'auto', accessKeyId: 'AK', secretAccessKey: 'SK', now: new Date('2026-12-14T10:00:00Z') };
    const a = presignGetV4({ ...base, url: new URL('https://b.example.test/listen/a%20b/x.mp3'), expiresInSec: 3600 });
    expect(a.pathname).toBe('/listen/a%20b/x.mp3');
    expect(a.searchParams.get('X-Amz-Expires')).toBe('3600');
    expect(a.searchParams.get('X-Amz-Signature')).toMatch(/^[0-9a-f]{64}$/);
    // The same request an hour later signs differently: a link is bound to its time.
    const b = presignGetV4({ ...base, now: new Date('2026-12-14T11:00:00Z'), url: new URL('https://b.example.test/listen/a%20b/x.mp3'), expiresInSec: 3600 });
    expect(b.searchParams.get('X-Amz-Signature')).not.toBe(a.searchParams.get('X-Amz-Signature'));
    expect(() => presignGetV4({ ...base, url: a, expiresInSec: 0 })).toThrow(RangeError);
    expect(() => presignGetV4({ ...base, url: a, expiresInSec: 604_801 })).toThrow(RangeError);
  });
});
