import { describe, expect, it } from 'vitest';
import { contentMd5, corsMatches, corsXml, parseCorsXml } from './cors-xml';

const rule = {
  allowedOrigins: ['https://app.skillrx.app', 'https://learner.up.railway.app'],
  allowedMethods: ['GET', 'HEAD'],
  allowedHeaders: ['Range'],
  exposeHeaders: ['Content-Range', 'Accept-Ranges', 'Content-Length', 'Content-Type', 'ETag'],
  maxAgeSeconds: 3600,
};

describe('corsXml', () => {
  it('writes one rule in the element order of S3 PutBucketCors', () => {
    expect(corsXml(rule)).toBe(
      '<?xml version="1.0" encoding="UTF-8"?><CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><CORSRule>' +
        '<AllowedHeader>Range</AllowedHeader><AllowedMethod>GET</AllowedMethod><AllowedMethod>HEAD</AllowedMethod>' +
        '<AllowedOrigin>https://app.skillrx.app</AllowedOrigin><AllowedOrigin>https://learner.up.railway.app</AllowedOrigin>' +
        '<ExposeHeader>Content-Range</ExposeHeader><ExposeHeader>Accept-Ranges</ExposeHeader><ExposeHeader>Content-Length</ExposeHeader>' +
        '<ExposeHeader>Content-Type</ExposeHeader><ExposeHeader>ETag</ExposeHeader><MaxAgeSeconds>3600</MaxAgeSeconds></CORSRule></CORSConfiguration>',
    );
  });

  it('escapes what XML needs escaped, and reads it back', () => {
    const odd = { ...rule, allowedOrigins: ['https://a.test/?x=1&y=<2>'] };
    expect(corsXml(odd)).toContain('<AllowedOrigin>https://a.test/?x=1&amp;y=&lt;2&gt;</AllowedOrigin>');
    expect(parseCorsXml(corsXml(odd))[0]!.allowedOrigins).toEqual(['https://a.test/?x=1&y=<2>']);
  });
});

describe('parseCorsXml', () => {
  it('reads what it writes', () => {
    expect(parseCorsXml(corsXml(rule))).toEqual([rule]);
  });

  it('reads a store answer with whitespace, an ID, a second rule and no MaxAgeSeconds', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/">
  <CORSRule>
    <ID>one</ID>
    <AllowedOrigin> https://a.test </AllowedOrigin>
    <AllowedMethod>GET</AllowedMethod>
  </CORSRule>
  <CORSRule><AllowedOrigin>*</AllowedOrigin><AllowedMethod>PUT</AllowedMethod><MaxAgeSeconds>60</MaxAgeSeconds></CORSRule>
</CORSConfiguration>`;
    const rules = parseCorsXml(xml);
    expect(rules).toHaveLength(2);
    expect(rules[0]).toMatchObject({ allowedOrigins: ['https://a.test'], allowedMethods: ['GET'], allowedHeaders: [], exposeHeaders: [] });
    expect(rules[0]!.maxAgeSeconds).toBeNaN();
    expect(rules[1]).toMatchObject({ allowedOrigins: ['*'], allowedMethods: ['PUT'], maxAgeSeconds: 60 });
  });

  it('an empty configuration is no rules', () => {
    expect(parseCorsXml('<CORSConfiguration/>')).toEqual([]);
    expect(parseCorsXml('')).toEqual([]);
  });
});

describe('corsMatches', () => {
  it('matches the same rule whatever the order and the header-name case (idempotent: nothing to write)', () => {
    const echoed = {
      ...rule,
      allowedOrigins: [...rule.allowedOrigins].reverse(),
      allowedMethods: ['HEAD', 'GET'],
      allowedHeaders: ['range'],
      exposeHeaders: ['etag', 'content-type', 'content-length', 'accept-ranges', 'content-range'],
    };
    expect(corsMatches([echoed], rule)).toBe(true);
    expect(corsMatches(parseCorsXml(corsXml(rule)), rule)).toBe(true);
  });

  it('does not match none, two rules, another origin, a missing exposed header or another max age', () => {
    expect(corsMatches([], rule)).toBe(false);
    expect(corsMatches([rule, rule], rule)).toBe(false);
    expect(corsMatches([{ ...rule, allowedOrigins: ['https://app.skillrx.app'] }], rule)).toBe(false);
    expect(corsMatches([{ ...rule, exposeHeaders: ['Content-Range'] }], rule)).toBe(false);
    expect(corsMatches([{ ...rule, maxAgeSeconds: 600 }], rule)).toBe(false);
    expect(corsMatches([{ ...rule, allowedMethods: ['GET', 'HEAD', 'PUT'] }], rule)).toBe(false);
  });
});

describe('contentMd5', () => {
  it('is the base64 MD5 digest of the body (RFC 1864)', () => {
    expect(contentMd5('')).toBe('1B2M2Y8AsgTpgAmY7PhCfg==');
    // md5("The quick brown fox jumps over the lazy dog") = 9e107d9d372bb6826bd81d3542a419d6
    expect(contentMd5('The quick brown fox jumps over the lazy dog')).toBe(Buffer.from('9e107d9d372bb6826bd81d3542a419d6', 'hex').toString('base64'));
    expect(contentMd5(corsXml(rule))).toMatch(/^[A-Za-z0-9+/]{22}==$/);
  });
});
