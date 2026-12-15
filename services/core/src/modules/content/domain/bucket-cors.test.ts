import { describe, expect, it } from 'vitest';
import { MEDIA_CORS, mediaCorsRule, mediaOrigins, rangeOk } from './bucket-cors';

describe('mediaOrigins', () => {
  it('takes CORS_ORIGINS and LEARNER_WEB_URL as origins, deduplicated and sorted', () => {
    expect(mediaOrigins(' https://learner.up.railway.app , https://console.up.railway.app,https://learner.up.railway.app', 'https://learner.up.railway.app/')).toEqual([
      'https://console.up.railway.app',
      'https://learner.up.railway.app',
    ]);
    expect(mediaOrigins('', 'https://skillrx.app/today?x=1')).toEqual(['https://skillrx.app']);
    expect(mediaOrigins('https://Skillrx.App:443', undefined)).toEqual(['https://skillrx.app']);
    expect(mediaOrigins('https://skillrx.app:8443', undefined)).toEqual(['https://skillrx.app:8443']);
  });

  it('keeps https only and drops wildcards, null, credentials and anything unparseable', () => {
    expect(mediaOrigins('http://localhost:8081,http://localhost:3001', 'http://localhost:8081')).toEqual([]);
    expect(mediaOrigins('*,https://*.skillrx.app,null,not a url,https://u:p@skillrx.app,ftp://skillrx.app,,https://ok.skillrx.app', undefined)).toEqual(['https://ok.skillrx.app']);
  });
});

describe('mediaCorsRule', () => {
  it('is the whole rule: GET and HEAD, Range in, the seek headers out, an hour', () => {
    expect(mediaCorsRule('https://a.test', 'https://b.test')).toEqual({
      allowedOrigins: ['https://a.test', 'https://b.test'],
      allowedMethods: ['GET', 'HEAD'],
      allowedHeaders: ['Range'],
      exposeHeaders: ['Content-Range', 'Accept-Ranges', 'Content-Length', 'Content-Type', 'ETag'],
      maxAgeSeconds: 3600,
    });
    expect(MEDIA_CORS.allowedHeaders).not.toContain('*');
  });

  it('is null with no https origin, so an empty rule never wipes the bucket CORS', () => {
    expect(mediaCorsRule('http://localhost:8081', undefined)).toBeNull();
    expect(mediaCorsRule('', undefined)).toBeNull();
  });
});

describe('rangeOk', () => {
  const a = { acceptRanges: 'bytes', allowOrigin: null };
  it('passes only a 206 for bytes 0-1', () => {
    expect(rangeOk({ ...a, status: 206, contentRange: 'bytes 0-1/48213' })).toBe(true);
    expect(rangeOk({ ...a, status: 206, contentRange: 'bytes 0-1/*' })).toBe(true);
    expect(rangeOk({ ...a, status: 200, contentRange: null })).toBe(false);
    expect(rangeOk({ ...a, status: 403, contentRange: null })).toBe(false);
    expect(rangeOk({ ...a, status: 206, contentRange: null })).toBe(false);
    expect(rangeOk({ ...a, status: 206, contentRange: 'bytes 0-48212/48213' })).toBe(false);
  });
});
