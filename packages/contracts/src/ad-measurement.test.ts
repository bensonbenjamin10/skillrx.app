import { describe, expect, it } from 'vitest';
import { AD_NOTICE_VERSION, AdLabel, AdMeasurementAtSignIn, SetAdMeasurementBody } from './ad-measurement';
import { AD_EVENTS, AD_NOTICES, adNoticeText } from './ad-measurement-notice';
import { Me, Session, VerifySignInBody, routes } from './index';

describe('ad measurement, the contract', () => {
  it('the version the app shows has its words on both surfaces and names all four events', () => {
    const n = AD_NOTICES[AD_NOTICE_VERSION]!;
    expect(n.events).toEqual(AD_EVENTS);
    expect(adNoticeText(n, 'signIn')).toContain('See what is shared, or turn it off.');
    expect(adNoticeText(n, 'me')).toContain('Turning it off stops it from then on.');
    // Every version label is one the proof can keep.
    for (const v of Object.keys(AD_NOTICES)) expect(AdLabel.safeParse(v).success).toBe(true);
  });

  it('a version or app label is letters, digits and . + _ - only', () => {
    for (const ok of ['2026-12-14', '1.4.0', '1.4.0+52', 'unknown']) expect(AdLabel.safeParse(ok).success).toBe(true);
    for (const bad of ['', '1.0 (52)', 'a'.repeat(41), '<b>', 'v1\n']) expect(AdLabel.safeParse(bad).success).toBe(false);
  });

  it('sign-in sends all four fields or none; an older build sends none', () => {
    const base = { phone: '+919812345678', code: '123456', termsVersion: 't' };
    expect(VerifySignInBody.safeParse(base).success).toBe(true);
    expect(VerifySignInBody.safeParse({ ...base, adMeasurement: { allowed: true, touched: false, notice: '2026-12-14', app: '1.0.0' } }).success).toBe(true);
    expect(VerifySignInBody.safeParse({ ...base, adMeasurement: { allowed: true, touched: false, notice: '2026-12-14' } }).success).toBe(false);
    // A key a newer build adds is dropped, never a refused sign-in.
    expect(AdMeasurementAtSignIn.parse({ allowed: false, touched: true, notice: 'n', app: 'a', later: 1 })).toEqual({ allowed: false, touched: true, notice: 'n', app: 'a' });
  });

  it('Me sends the value itself; the app version is optional', () => {
    expect(SetAdMeasurementBody.parse({ allowed: false, notice: '2026-12-14' })).toEqual({ allowed: false, notice: '2026-12-14' });
    expect(SetAdMeasurementBody.safeParse({ allowed: true, notice: '2026-12-14', app: '1.0.0' }).success).toBe(true);
    expect(SetAdMeasurementBody.safeParse({ notice: '2026-12-14' }).success).toBe(false);
  });

  it('a session and Me from a server one deploy behind still parse', () => {
    const session = { accessToken: 'a', accessExpiresAt: '2026-12-14T00:00:00.000Z', refreshExpiresAt: '2026-12-14T00:00:00.000Z', doctor: { id: '0b0e7a3a-7d0e-4f6b-9a39-1f6f0a1d2c3e', displayName: null, isNew: true } };
    expect(Session.parse(session).adMeasurement).toBeUndefined();
    expect(Session.parse({ ...session, adMeasurement: { allowed: true } }).adMeasurement).toEqual({ allowed: true });
    expect(Me.shape.adMeasurement.safeParse(undefined).success).toBe(true);
    expect(Me.shape.adMeasurement.safeParse(null).success).toBe(true);
    expect(Me.shape.adMeasurement.safeParse({ allowed: false, firstNoteDone: true }).success).toBe(true);
  });

  it('the route is in the table every client and the server read', () => {
    expect(routes.adMeasurement.set).toMatchObject({ method: 'PUT', path: '/v1/me/ad-measurement', auth: true });
  });
});
