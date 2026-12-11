import { describe, expect, it } from 'vitest';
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
    removeOf: () => Promise.reject(new Error('unused')),
  };
  return { port, removed };
};
const push = (ticket: (m: PushMessage) => PushTicket) => {
  const sent: PushMessage[] = [];
  const port: PushPort = { send: (ms) => (sent.push(...ms), Promise.resolve(ms.map(ticket))) };
  return { port, sent };
};
const item = (doctorId: string) => ({ doctorId, title: 'T', body: 'B', url: '/today' });

describe('ReminderDeliveryService', () => {
  it('pushes to every device of each doctor in one batch; a doctor is SENT when any device took it', async () => {
    const d = devices([{ doctorId: 'a', token: 'ta1' }, { doctorId: 'a', token: 'ta2' }, { doctorId: 'b', token: 'tb' }]);
    const p = push((m) => (m.to === 'ta1' ? { ok: false, code: 'DEVICE_NOT_REGISTERED' } : { ok: true }));
    const out = await new ReminderDeliveryService(d.port, p.port, null).push([item('a'), item('b'), item('c')]);
    expect(p.sent.map((m) => m.to)).toEqual(['ta1', 'ta2', 'tb']);
    expect(p.sent[0]!.data).toEqual({ url: '/today' });
    expect([...out]).toEqual([['a', 'SENT'], ['b', 'SENT'], ['c', 'NO_DEVICE']]);
  });
  it('removes a token Expo reports DeviceNotRegistered', async () => {
    const d = devices([{ doctorId: 'a', token: 'dead' }]);
    const out = await new ReminderDeliveryService(d.port, push(() => ({ ok: false, code: 'DEVICE_NOT_REGISTERED' })).port, null).push([item('a')]);
    expect(out.get('a')).toBe('DEVICE_NOT_REGISTERED');
    expect(d.removed).toEqual(['dead']);
  });
  it('keeps tokens on other failures', async () => {
    const d = devices([{ doctorId: 'a', token: 't' }]);
    const out = await new ReminderDeliveryService(d.port, push(() => ({ ok: false, code: 'PUSH_UNAVAILABLE' })).port, null).push([item('a')]);
    expect([out.get('a'), d.removed]).toEqual(['PUSH_UNAVAILABLE', []]);
  });
  it('WhatsApp: not configured is a typed skip; otherwise the port’s outcome', async () => {
    const d = devices([]);
    const p = push(() => ({ ok: true })).port;
    expect(await new ReminderDeliveryService(d.port, p, null).whatsapp('+919812345678', {})).toBe('WHATSAPP_NOT_CONFIGURED');
    const wa: WhatsAppPort = { sendReminder: () => Promise.resolve({ ok: false, code: 'WHATSAPP_OPTED_OUT' }) };
    expect(await new ReminderDeliveryService(d.port, p, wa).whatsapp('+919812345678', {})).toBe('WHATSAPP_OPTED_OUT');
  });
});
