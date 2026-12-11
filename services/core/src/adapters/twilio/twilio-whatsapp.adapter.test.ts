import { describe, expect, it } from 'vitest';
import { TwilioWhatsAppAdapter } from './twilio-whatsapp.adapter';

const cfg = { accountSid: 'AC123', authToken: 'tok', from: 'whatsapp:+14155238886', contentSid: 'HX0123456789abcdef0123456789abcdef' };
type Call = { url: string; init: RequestInit };
const fake = (status: number, body: unknown, calls: Call[] = []): typeof fetch =>
  (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
const vars = { '1': 'Dr Asha', '2': '6 cards (2 min)', '3': 'https://skillrx.app/today' };

describe('TwilioWhatsAppAdapter', () => {
  it('sends the template by Content SID with its variables, from the WhatsApp sender, with basic auth', async () => {
    const calls: Call[] = [];
    expect(await new TwilioWhatsAppAdapter(cfg, fake(201, { sid: 'SM1', status: 'queued' }, calls)).sendReminder('+919812345678', vars)).toEqual({ ok: true });
    expect(calls[0]!.url).toBe('https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json');
    const form = new URLSearchParams(String(calls[0]!.init.body));
    expect(form.get('To')).toBe('whatsapp:+919812345678');
    expect(form.get('From')).toBe('whatsapp:+14155238886');
    expect(form.get('ContentSid')).toBe(cfg.contentSid);
    expect(JSON.parse(form.get('ContentVariables')!)).toEqual(vars);
    expect((calls[0]!.init.headers as Record<string, string>).authorization).toBe(`Basic ${Buffer.from('AC123:tok').toString('base64')}`);
  });
  it('a bare number gets the whatsapp: prefix; a Messaging Service SID is sent as one', async () => {
    const calls: Call[] = [];
    await new TwilioWhatsAppAdapter({ ...cfg, from: '+14155238886' }, fake(201, {}, calls)).sendReminder('+919812345678', vars);
    await new TwilioWhatsAppAdapter({ ...cfg, from: 'MG0123456789abcdef0123456789abcdef' }, fake(201, {}, calls)).sendReminder('+919812345678', vars);
    expect(new URLSearchParams(String(calls[0]!.init.body)).get('From')).toBe('whatsapp:+14155238886');
    const second = new URLSearchParams(String(calls[1]!.init.body));
    expect([second.get('From'), second.get('MessagingServiceSid')]).toEqual([null, 'MG0123456789abcdef0123456789abcdef']);
  });
  it('maps Twilio errors to typed codes', async () => {
    const send = (status: number, code?: number) => new TwilioWhatsAppAdapter(cfg, fake(status, code ? { code } : {})).sendReminder('+919812345678', vars);
    expect(await send(400, 21211)).toEqual({ ok: false, code: 'WHATSAPP_INVALID_NUMBER' });
    expect(await send(400, 21610)).toEqual({ ok: false, code: 'WHATSAPP_OPTED_OUT' });
    expect(await send(400, 63049)).toEqual({ ok: false, code: 'WHATSAPP_OPTED_OUT' });
    expect(await send(400, 63050)).toEqual({ ok: false, code: 'WHATSAPP_OPTED_OUT' });
    expect(await send(400, 63030)).toEqual({ ok: false, code: 'WHATSAPP_REFUSED' });
    expect(await send(429, 20429)).toEqual({ ok: false, code: 'WHATSAPP_RATE_LIMITED' });
    expect(await send(400, 63018)).toEqual({ ok: false, code: 'WHATSAPP_RATE_LIMITED' });
    expect(await send(401, 20003)).toEqual({ ok: false, code: 'WHATSAPP_REFUSED' });
    expect(await send(400, 21656)).toEqual({ ok: false, code: 'WHATSAPP_REFUSED' });
    expect(await send(500)).toEqual({ ok: false, code: 'WHATSAPP_UNAVAILABLE' });
  });
  it('unreachable or timed out is unavailable', async () => {
    const down = (async () => { throw Object.assign(new Error('t'), { name: 'TimeoutError' }); }) as unknown as typeof fetch;
    expect(await new TwilioWhatsAppAdapter(cfg, down).sendReminder('+919812345678', vars)).toEqual({ ok: false, code: 'WHATSAPP_UNAVAILABLE' });
  });
});
