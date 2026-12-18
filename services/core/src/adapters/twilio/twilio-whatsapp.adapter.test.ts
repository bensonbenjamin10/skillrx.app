import { describe, expect, it } from 'vitest';
import { TwilioWhatsAppAdapter, twilioSignature } from './twilio-whatsapp.adapter';

const cfg = { accountSid: 'AC123', authToken: 'tok', from: 'whatsapp:+14155238886', contentSid: 'HX0123456789abcdef0123456789abcdef' };
type Call = { url: string; init: RequestInit };
const fake = (status: number, body: unknown, calls: Call[] = []): typeof fetch =>
  (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
const CB = 'https://core.example.com/v1/messaging/whatsapp/status';
const vars = { '1': 'Dr Asha', '2': '6 cards (2 min)', '3': 'https://skillrx.app/today' };

describe('TwilioWhatsAppAdapter', () => {
  it('sends the template by Content SID with its variables, from the WhatsApp sender, with basic auth', async () => {
    const calls: Call[] = [];
    expect(await new TwilioWhatsAppAdapter(cfg, fake(201, { sid: 'SM1', status: 'queued' }, calls)).sendReminder('+919812345678', vars)).toEqual({ ok: true, id: 'SM1' });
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
    expect(await send(400, 63049)).toEqual({ ok: false, code: 'WHATSAPP_HELD_BY_META' });
    expect(await send(400, 63050)).toEqual({ ok: false, code: 'WHATSAPP_HELD_BY_META' });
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
  it('asks for status callbacks only when an address is configured', async () => {
    const calls: Call[] = [];
    await new TwilioWhatsAppAdapter(cfg, fake(201, {}, calls)).sendReminder('+919812345678', vars);
    await new TwilioWhatsAppAdapter({ ...cfg, statusCallback: CB }, fake(201, {}, calls)).sendReminder('+919812345678', vars);
    expect(new URLSearchParams(String(calls[0]!.init.body)).get('StatusCallback')).toBeNull();
    expect(new URLSearchParams(String(calls[1]!.init.body)).get('StatusCallback')).toBe(CB);
  });
  it('signs as Twilio documents it', () => {
    // https://www.twilio.com/docs/usage/webhooks/webhooks-security (the documented example)
    const params = { CallSid: 'CA1234567890ABCDE', Caller: '+12349013030', Digits: '1234', From: '+12349013030', To: '+18005551212' };
    expect(twilioSignature('12345', 'https://mycompany.com/myapp.php?foo=1&bar=2', params)).toBe('0/KCTR6DLpKmkAf8muzZqo1nDgQ=');
  });
  it('reads a signed status: delivered and read are DELIVERED, queued and sent are not final, failures are typed', () => {
    const a = new TwilioWhatsAppAdapter({ ...cfg, statusCallback: CB });
    const read = (p: Record<string, string>) => a.readStatus(p, twilioSignature('tok', CB, p));
    const base = { AccountSid: 'AC123', MessageSid: 'SM1' };
    expect(read({ ...base, MessageStatus: 'delivered' })).toEqual({ id: 'SM1', outcome: 'DELIVERED' });
    expect(read({ ...base, MessageStatus: 'read' })).toEqual({ id: 'SM1', outcome: 'DELIVERED' });
    expect(read({ ...base, MessageStatus: 'sent' })).toEqual({ id: 'SM1', outcome: null });
    expect(read({ ...base, MessageStatus: 'undelivered', ErrorCode: '63003' })).toEqual({ id: 'SM1', outcome: 'WHATSAPP_INVALID_NUMBER' });
    expect(read({ ...base, MessageStatus: 'failed', ErrorCode: '21610' })).toEqual({ id: 'SM1', outcome: 'WHATSAPP_OPTED_OUT' });
    expect(read({ ...base, MessageStatus: 'failed', ErrorCode: '63049' })).toEqual({ id: 'SM1', outcome: 'WHATSAPP_HELD_BY_META' });
    expect(read({ ...base, MessageStatus: 'failed', ErrorCode: '63018' })).toEqual({ id: 'SM1', outcome: 'WHATSAPP_RATE_LIMITED' });
    expect(read({ ...base, MessageStatus: 'undelivered', ErrorCode: '30003' })).toEqual({ id: 'SM1', outcome: 'WHATSAPP_UNAVAILABLE' });
    expect(read({ ...base, MessageStatus: 'failed', ErrorCode: '63016' })).toEqual({ id: 'SM1', outcome: 'WHATSAPP_REFUSED' });
  });
  it('believes no status that is unsigned, signed for another address or account, or with no address configured', () => {
    const a = new TwilioWhatsAppAdapter({ ...cfg, statusCallback: CB });
    const p = { AccountSid: 'AC123', MessageSid: 'SM1', MessageStatus: 'delivered' };
    expect(a.readStatus(p, undefined)).toBeNull();
    expect(a.readStatus(p, twilioSignature('other', CB, p))).toBeNull();
    expect(a.readStatus(p, twilioSignature('tok', 'https://evil.example/x', p))).toBeNull();
    expect(a.readStatus({ ...p, MessageStatus: 'read' }, twilioSignature('tok', CB, p))).toBeNull();
    const other = { ...p, AccountSid: 'AC999' };
    expect(a.readStatus(other, twilioSignature('tok', CB, other))).toBeNull();
    expect(new TwilioWhatsAppAdapter(cfg).readStatus(p, twilioSignature('tok', CB, p))).toBeNull();
    expect(a.readStatus(p, 'not base64 at all')).toBeNull();
  });
  it('reads a signed incoming message: her number without the whatsapp: prefix, and what she wrote', () => {
    const IN = 'https://core.example.com/v1/messaging/whatsapp/inbound';
    const a = new TwilioWhatsAppAdapter({ ...cfg, inboundUrl: IN });
    const p = { AccountSid: 'AC123', MessageSid: 'SM2', From: 'whatsapp:+919876543210', To: cfg.from, Body: 'STOP' };
    expect(a.readInbound(p, twilioSignature('tok', IN, p))).toEqual({ from: '+919876543210', text: 'STOP' });
    expect(a.readInbound(p, undefined)).toBeNull();
    expect(a.readInbound(p, twilioSignature('tok', CB, p))).toBeNull();
    const other = { ...p, AccountSid: 'AC999' };
    expect(a.readInbound(other, twilioSignature('tok', IN, other))).toBeNull();
    const odd = { ...p, From: 'whatsapp:12345' };
    expect(a.readInbound(odd, twilioSignature('tok', IN, odd))).toEqual({ from: null, text: 'STOP' });
    // Twilio's opt-out management names the keyword it matched: it wins over the words she typed.
    const managed = { ...p, Body: 'Stop sending these please', OptOutType: 'STOP' };
    expect(a.readInbound(managed, twilioSignature('tok', IN, managed))).toEqual({ from: '+919876543210', text: 'STOP' });
    const help = { ...p, Body: 'hello', OptOutType: 'HELP' };
    expect(a.readInbound(help, twilioSignature('tok', IN, help))).toEqual({ from: '+919876543210', text: 'hello' });
    expect(new TwilioWhatsAppAdapter(cfg).readInbound(p, twilioSignature('tok', IN, p))).toBeNull();
  });
});
