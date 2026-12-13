import { describe, expect, it } from 'vitest';
import { allowsAds, consentCookie, consentFromCookies, CONSENT_MAX_AGE_S, parseConsent } from './consent';

describe('the cookie choice', () => {
  it('is nothing until the visitor chooses, and only "ads" allows a tag', () => {
    expect(parseConsent(undefined)).toBeNull();
    expect(parseConsent('yes')).toBeNull();
    expect(allowsAds(null)).toBe(false);
    expect(allowsAds('needed')).toBe(false);
    expect(allowsAds('ads')).toBe(true);
  });

  it('is read from a cookie header and written for 180 days, secure on https', () => {
    expect(consentFromCookies('a=1; skillrx_consent=ads; b=2')).toBe('ads');
    expect(consentFromCookies('skillrx_demo=x')).toBeNull();
    expect(consentCookie('needed', true)).toBe(`skillrx_consent=needed; Path=/; Max-Age=${CONSENT_MAX_AGE_S}; SameSite=Lax; Secure`);
    expect(consentCookie('ads', false)).not.toContain('Secure');
    expect(CONSENT_MAX_AGE_S).toBe(180 * 86400);
  });
});
