import { describe, expect, it } from 'vitest';
import { TwilioVerifyAdapter } from './twilio-verify.adapter';

const cfg = { accountSid: 'AC123', authToken: 'tok', serviceSid: 'VA123' };
type Call = { url: string; init: RequestInit };
const fake = (status: number, body: unknown, calls: Call[] = []): typeof fetch =>
  (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;

describe('TwilioVerifyAdapter', () => {
  it('starts a verification on the asked channel with basic auth', async () => {
    const calls: Call[] = [];
    const a = new TwilioVerifyAdapter(cfg, fake(201, { status: 'pending' }, calls));
    expect(await a.start('+919812345678', 'whatsapp')).toEqual({ ok: true });
    expect(calls[0]!.url).toBe('https://verify.twilio.com/v2/Services/VA123/Verifications');
    expect(String(calls[0]!.init.body)).toBe('To=%2B919812345678&Channel=whatsapp');
    expect((calls[0]!.init.headers as Record<string, string>).authorization).toBe(`Basic ${Buffer.from('AC123:tok').toString('base64')}`);
  });
  it('maps Twilio errors to outcomes', async () => {
    expect(await new TwilioVerifyAdapter(cfg, fake(400, { code: 68008 })).start('+919812345678', 'whatsapp')).toEqual({ ok: false, reason: 'channel_unavailable' });
    expect(await new TwilioVerifyAdapter(cfg, fake(400, { code: 60200 })).start('+1', 'sms')).toEqual({ ok: false, reason: 'invalid_phone' });
    expect(await new TwilioVerifyAdapter(cfg, fake(429, { code: 60203 })).start('+919812345678', 'sms')).toEqual({ ok: false, reason: 'rate_limited' });
    expect(await new TwilioVerifyAdapter(cfg, fake(400, { code: 60205 })).start('+914422334455', 'sms')).toEqual({ ok: false, reason: 'invalid_phone' });
    expect(await new TwilioVerifyAdapter(cfg, fake(429, { code: 20429 })).start('+919812345678', 'sms')).toEqual({ ok: false, reason: 'unavailable' });
    expect(await new TwilioVerifyAdapter(cfg, fake(500, {})).start('+919812345678', 'sms')).toEqual({ ok: false, reason: 'unavailable' });
  });
  it('checks a code: approved, wrong, expired', async () => {
    expect(await new TwilioVerifyAdapter(cfg, fake(200, { status: 'approved' })).check('+919812345678', '123456')).toBe('approved');
    expect(await new TwilioVerifyAdapter(cfg, fake(200, { status: 'pending' })).check('+919812345678', '123456')).toBe('wrong');
    expect(await new TwilioVerifyAdapter(cfg, fake(404, { code: 20404 })).check('+919812345678', '123456')).toBe('expired');
    expect(await new TwilioVerifyAdapter(cfg, fake(429, { code: 60202 })).check('+919812345678', '123456')).toBe('expired');
    for (const status of ['canceled', 'expired', 'max_attempts_reached', 'failed'])
      expect(await new TwilioVerifyAdapter(cfg, fake(200, { status })).check('+919812345678', '123456')).toBe('expired');
  });
  it('a timeout is unknown (the code may still arrive)', async () => {
    const slow = (async () => { throw Object.assign(new Error('timed out'), { name: 'TimeoutError' }); }) as unknown as typeof fetch;
    expect(await new TwilioVerifyAdapter(cfg, slow).start('+919812345678', 'sms')).toEqual({ ok: false, reason: 'unknown' });
  });
  it('reports unavailable when Twilio cannot be reached', async () => {
    const down = (async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch;
    const a = new TwilioVerifyAdapter(cfg, down);
    expect(await a.start('+919812345678', 'sms')).toEqual({ ok: false, reason: 'unavailable' });
    expect(await a.check('+919812345678', '123456')).toBe('unavailable');
  });
});
