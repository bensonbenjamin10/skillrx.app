import { ApiCallError } from '@skillrx/api-client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { consentLine, indianMobile, lastFive, WAITLIST_CONSENT_VERSION } from './reply';
import { waitlistPost } from './route';
import { waitlistVia } from './source';

describe('the number a visitor types', () => {
  it('takes ten digits from 6 to 9, with spaces, +91, 91 or 0 in front', () => {
    for (const t of ['98765 43210', '+91 98765 43210', '919876543210', '09876543210', '98765-43210'])
      expect(indianMobile(t)).toBe('+919876543210');
    for (const t of ['98765 432', '58765 43210', '987654321012', 'abc', '', '+1 9876543210']) expect(indianMobile(t)).toBeNull();
    expect(lastFive('+919876543210')).toBe('43210');
  });
  it('words the consent line as the board does', () => {
    expect(consentLine('General Surgery')).toBe('Send me one WhatsApp message from SkillRx when General Surgery opens. This is my number.');
  });
});

describe('the waitlist adapter', () => {
  const join = { phone: '+919876543210', specialtyId: 'general-surgery', consent: true as const, consentVersion: '2026-12-14' };
  const failWith = (e: unknown) => (() => ({ publicSite: { waitlistJoin: () => Promise.reject(e), waitlistLeave: () => Promise.reject(e) } })) as never;
  it('is off with no key or no API, and sends the key only on its own client', async () => {
    const make = vi.fn(() => ({ publicSite: { waitlistJoin: async () => ({ state: 'listed' as const }), waitlistLeave: async () => ({ state: 'left' as const }) } }));
    expect(await waitlistVia('https://api.test', null, make as never).join(join)).toEqual({ kind: 'unavailable' });
    expect(await waitlistVia(null, 'k', make as never).join(join)).toEqual({ kind: 'unavailable' });
    expect(make).not.toHaveBeenCalled();
    expect(await waitlistVia('https://api.test', 'k3y', make as never).join(join)).toEqual({ kind: 'listed' });
    expect(await waitlistVia('https://api.test', 'k3y', make as never).leave({ phone: join.phone })).toEqual({ kind: 'left' });
    expect(make).toHaveBeenCalledWith(expect.objectContaining({ headers: { 'x-website-key': 'k3y' } }));
  });
  it('turns the caps into their own panels and anything else into unavailable, logging only the code', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const limited = (cap: 'visitor' | 'shared') => new ApiCallError('RATE_LIMITED', 'x', 429, null, [], null, 3600, null, cap);
    expect(await waitlistVia('https://a', 'k', failWith(limited('visitor'))).join(join)).toEqual({ kind: 'busy' });
    expect(await waitlistVia('https://a', 'k', failWith(limited('shared'))).join(join)).toEqual({ kind: 'full' });
    expect(await waitlistVia('https://a', 'k', failWith(limited('visitor'))).leave({ phone: join.phone })).toEqual({ kind: 'busy' });
    expect(await waitlistVia('https://a', 'k', failWith(new ApiCallError('VALIDATION_FAILED', 'x', 400, null))).join(join)).toEqual({ kind: 'invalid' });
    expect(await waitlistVia('https://a', 'k', failWith(new ApiCallError('DEPENDENCY_UNAVAILABLE', 'x', 503, null))).join(join)).toEqual({ kind: 'unavailable' });
    expect(err).toHaveBeenCalledWith('website.waitlist_join_failed code=DEPENDENCY_UNAVAILABLE');
    expect(JSON.stringify(err.mock.calls)).not.toContain('98765');
    err.mockRestore();
  });
});

describe("the site's /waitlist routes", () => {
  const on = { NODE_ENV: 'test', SKILLRX_WAITLIST: 'on', WEBSITE_API_KEY: 'k3y', SKILLRX_API_URL: 'https://api.test', SKILLRX_SITE_URL: 'https://site.test' };
  afterEach(() => vi.unstubAllEnvs());
  const stub = (env: Record<string, string>) => Object.entries(env).forEach(([k, v]) => vi.stubEnv(k, v));
  const same = (extra: Record<string, string> = {}) => new Headers({ 'content-type': 'application/json', 'sec-fetch-site': 'same-origin', 'x-real-ip': '49.36.10.5', ...extra });
  const req = (body: unknown) => new Request('https://site.test/waitlist', { method: 'POST', body: JSON.stringify(body) });
  const api = () => ({ join: vi.fn(async () => ({ kind: 'listed' as const })), leave: vi.fn(async () => ({ kind: 'left' as const })) });

  it('does not exist while switched off', async () => {
    stub({ ...on, SKILLRX_WAITLIST: 'off' });
    expect((await waitlistPost(req({}), same(), 'join', api())).status).toBe(404);
    stub({ ...on, WEBSITE_API_KEY: '' });
    expect((await waitlistPost(req({}), same(), 'join', api())).status).toBe(404);
  });
  it('sends nothing and says so when the trusted address is missing', async () => {
    stub(on);
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const a = api();
    const h = same();
    h.delete('x-real-ip');
    const res = await waitlistPost(req({ phone: '+919876543210', specialtyId: 'general-surgery', consent: true }), h, 'join', a);
    expect(await res.json()).toEqual({ kind: 'unavailable' });
    expect(a.join).not.toHaveBeenCalled();
    expect(err).toHaveBeenCalledWith('website.waitlist_join_failed code=NO_ADDRESS');
    err.mockRestore();
  });
  it('refuses another site', async () => {
    stub(on);
    const a = api();
    const res = await waitlistPost(req({ phone: '+919876543210' }), same({ 'sec-fetch-site': 'cross-site' }), 'leave', a);
    expect(res.status).toBe(403);
    expect(a.leave).not.toHaveBeenCalled();
  });
  it('adds the consent wording date and the trusted address; the browser cannot set either', async () => {
    stub(on);
    const a = api();
    const res = await waitlistPost(
      req({ phone: '+919876543210', specialtyId: 'general-surgery', consent: true, consentVersion: '1999-01-01', ip: '1.1.1.1' }),
      same(),
      'join',
      a,
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ kind: 'listed' });
    expect(a.join).toHaveBeenCalledWith({ phone: '+919876543210', specialtyId: 'general-surgery', consent: true, consentVersion: WAITLIST_CONSENT_VERSION, ip: '49.36.10.5' });
  });
  it('sends nothing without the tick or with a number that is not one', async () => {
    stub(on);
    const a = api();
    for (const body of [{ phone: '+919876543210', specialtyId: 'general-surgery', consent: false }, { phone: '12345', specialtyId: 'general-surgery', consent: true }, null]) {
      const res = await waitlistPost(req(body), same(), 'join', a);
      expect(res.status).toBe(400);
    }
    expect((await waitlistPost(req({ phone: 'x' }), same(), 'leave', a)).status).toBe(400);
    expect(a.join).not.toHaveBeenCalled();
    expect(a.leave).not.toHaveBeenCalled();
  });
});
