import { describe, expect, it } from 'vitest';
import type { Deliveries, NewDelivery } from '../repository/deliveries';
import type { PushDevices } from '../repository/devices';
import type { PushMessage, PushPort, PushTicket, WhatsAppPort } from './channels';
import { ReminderDeliveryService } from './reminder-delivery.service';

const devices = (rows: Array<{ doctorId: string; token: string }>) => {
  const removed: string[] = [];
  const port: PushDevices = {
    register: () => Promise.reject(new Error('unused')),
    tokensOf: (ids) => Promise.resolve(rows.filter((r) => ids.includes(r.doctorId) && !removed.includes(r.token))),
    remove: (tokens) => {
      removed.push(...tokens);
      return Promise.resolve(tokens.length);
    },
    removeStale: () => Promise.reject(new Error('unused')),
    removeOf: () => Promise.reject(new Error('unused')),
  };
  return { port, removed };
};
const push = (ticket: (m: PushMessage) => PushTicket) => {
  const sent: PushMessage[] = [];
  const port: PushPort = { send: (ms) => (sent.push(...ms), Promise.resolve(ms.map(ticket))), receipts: () => Promise.resolve(new Map()) };
  return { port, sent };
};
const kept = () => {
  const rows: NewDelivery[] = [];
  const port = { record: (r: readonly NewDelivery[]) => (rows.push(...r), Promise.resolve()) } as unknown as Deliveries;
  return { port, rows };
};
const item = (doctorId: string) => ({ doctorId, title: 'T', body: 'B', url: '/today' });

describe('ReminderDeliveryService', () => {
  it('pushes to every device of each doctor in one batch; a doctor is SENT when any device took it', async () => {
    const d = devices([{ doctorId: 'a', token: 'ta1' }, { doctorId: 'a', token: 'ta2' }, { doctorId: 'b', token: 'tb' }]);
    const p = push((m) => (m.to === 'ta1' ? { ok: false, code: 'DEVICE_NOT_REGISTERED' } : { ok: true }));
    const out = await new ReminderDeliveryService(d.port, p.port, null, kept().port).push([item('a'), item('b'), item('c')]);
    expect(p.sent.map((m) => m.to)).toEqual(['ta1', 'ta2', 'tb']);
    expect(p.sent[0]!.data).toEqual({ url: '/today' });
    expect([...out]).toEqual([['a', 'SENT'], ['b', 'SENT'], ['c', 'NO_DEVICE']]);
  });
  it('removes a token Expo reports DeviceNotRegistered', async () => {
    const d = devices([{ doctorId: 'a', token: 'dead' }]);
    const out = await new ReminderDeliveryService(d.port, push(() => ({ ok: false, code: 'DEVICE_NOT_REGISTERED' })).port, null, kept().port).push([item('a')]);
    expect(out.get('a')).toBe('DEVICE_NOT_REGISTERED');
    expect(d.removed).toEqual(['dead']);
  });
  it('keeps tokens on other failures', async () => {
    const d = devices([{ doctorId: 'a', token: 't' }]);
    const out = await new ReminderDeliveryService(d.port, push(() => ({ ok: false, code: 'PUSH_UNAVAILABLE' })).port, null, kept().port).push([item('a')]);
    expect([out.get('a'), d.removed]).toEqual(['PUSH_UNAVAILABLE', []]);
  });
  it('WhatsApp: not configured is a typed skip; otherwise the port’s outcome', async () => {
    const d = devices([]);
    const p = push(() => ({ ok: true })).port;
    const wa1 = { doctorId: 'a', phone: '+919812345678', variables: {} };
    expect(await new ReminderDeliveryService(d.port, p, null, kept().port).whatsapp(wa1)).toBe('WHATSAPP_NOT_CONFIGURED');
    const wa: WhatsAppPort = { sendReminder: () => Promise.resolve({ ok: false, code: 'WHATSAPP_OPTED_OUT' }), readStatus: () => null, readInbound: () => null };
    expect(await new ReminderDeliveryService(d.port, p, wa, kept().port).whatsapp(wa1)).toBe('WHATSAPP_OPTED_OUT');
  });
  it('records each message a provider took, with its ticket or SID and the caller’s id', async () => {
    const at = new Date('2026-12-19T03:30:00Z');
    const d = devices([{ doctorId: 'a', token: 'ta1' }, { doctorId: 'a', token: 'ta2' }, { doctorId: 'b', token: 'tb' }]);
    const p = push((m) => (m.to === 'ta2' ? { ok: false, code: 'PUSH_REFUSED' } : m.to === 'tb' ? { ok: true } : { ok: true, id: `tk-${m.to}` }));
    const k = kept();
    await new ReminderDeliveryService(d.port, p.port, null, k.port).push([{ ...item('a'), ref: 'm1' }, item('b')], at);
    expect(k.rows).toEqual([{ channel: 'push', providerId: 'tk-ta1', ref: 'm1', doctorId: 'a', token: 'ta1', sentAt: at }]);
    const wa: WhatsAppPort = { sendReminder: () => Promise.resolve({ ok: true, id: 'SM9' }), readStatus: () => null, readInbound: () => null };
    const k2 = kept();
    expect(await new ReminderDeliveryService(d.port, p.port, wa, k2.port).whatsapp({ doctorId: 'a', phone: '+919812345678', variables: {}, ref: 'm1' }, at)).toBe('SENT');
    expect(k2.rows).toEqual([{ channel: 'whatsapp', providerId: 'SM9', ref: 'm1', doctorId: 'a', token: null, sentAt: at }]);
  });
  it('a message that went is still SENT when recording it fails', async () => {
    const d = devices([{ doctorId: 'a', token: 't' }]);
    const broken = { record: () => Promise.reject(new Error('db down')) } as unknown as Deliveries;
    const out = await new ReminderDeliveryService(d.port, push(() => ({ ok: true, id: 'x' })).port, null, broken).push([item('a')]);
    expect(out.get('a')).toBe('SENT');
  });
});
