import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TwilioWhatsAppAdapter, twilioSignature } from '../src/adapters/twilio/twilio-whatsapp.adapter';
import { RemindersService } from '../src/modules/engagement';
import { NotificationsService } from '../src/modules/engagement/service/notifications.service';
import { NudgeReportService } from '../src/modules/engagement/service/nudge-report.service';
import { PUSH, WHATSAPP, type PushPort, type WhatsAppPort, type WhatsAppResult } from '../src/modules/messaging';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+9197${n}${run.slice(1)}`; // 970… to 975…: mobile ranges
const TZ = 'Asia/Kolkata';
const INBOUND = 'https://core.example.test/v1/messaging/whatsapp/inbound';
const TWILIO = { accountSid: 'ACtest', authToken: 'tok', from: 'whatsapp:+14155238886', contentSid: 'HX0123456789abcdef0123456789abcdef', inboundUrl: INBOUND };
const fakePush: PushPort = { send: (ms) => Promise.resolve(ms.map(() => ({ ok: true as const }))), receipts: () => Promise.resolve(new Map()) };
// Twilio's real signature reading; sending is faked: a number in `optedOutAtTwilio` gets Twilio's 21610.
const twilio = new TwilioWhatsAppAdapter(TWILIO);
const whatsapped: string[] = [];
const optedOutAtTwilio = new Set<string>();
const whatsappPort: WhatsAppPort = {
  sendReminder: (to): Promise<WhatsAppResult> => {
    whatsapped.push(to);
    return Promise.resolve(optedOutAtTwilio.has(to) ? { ok: false, code: 'WHATSAPP_OPTED_OUT' } : { ok: true, id: `SM${whatsapped.length}` });
  },
  readStatus: (p, s) => twilio.readStatus(p, s),
  readInbound: (p, s) => twilio.readInbound(p, s),
};
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const MIN = 60_000;
const T0 = new Date(Math.floor(Date.now() / MIN) * MIN);
const hhmm = (t: Date, tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
/** A zone where it is mid-day now, so the reminder's window crosses neither midnight nor the 4 am day turn. */
const calm = ['Asia/Kolkata', 'Europe/London', 'America/Los_Angeles', 'Asia/Tokyo', 'America/Sao_Paulo', 'Australia/Sydney'].find((z) => {
  const h = Number(hhmm(T0, z).slice(0, 2));
  return h >= 10 && h <= 19;
})!;

let app: NestFastifyApplication;
let sql: postgres.Sql;
const doctors: Record<string, { access: string; id: string; phone: string }> = {};

const inject = (method: Method, path: string, payload: unknown, headers: Record<string, string>) =>
  app.getHttpAdapter().getInstance().inject({ method, url: path, payload: payload as string | object | undefined, headers });
const call = async (method: Method, path: string, body: unknown, token: string) => {
  const res = await inject(method, path, body, token ? { authorization: `Bearer ${token}` } : {});
  return { status: res.statusCode, json: res.body ? (res.json() as Json) : null };
};
const make = async (key: string, n: number) => {
  const p = phone(n);
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json!;
  const d = (doctors[key] = { access: s.accessToken as string, id: s.doctor.id as string, phone: p });
  await call('PATCH', '/v1/me', { displayName: `Notif ${key}` }, d.access);
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, d.access);
  expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: TZ }, d.access)).status).toBe(200);
  return d;
};
/** Twilio's incoming-message webhook, as Twilio sends it: a form, signed for our address. */
const reply = async (from: string, text: string, sign = true) => {
  const params = { AccountSid: TWILIO.accountSid, MessageSid: `SM${run}${text}`, From: `whatsapp:${from}`, To: TWILIO.from, Body: text };
  const headers: Record<string, string> = { 'content-type': 'application/x-www-form-urlencoded' };
  if (sign) headers['x-twilio-signature'] = twilioSignature(TWILIO.authToken, INBOUND, params);
  return (await inject('POST', '/v1/messaging/whatsapp/inbound', new URLSearchParams(params).toString(), headers)).statusCode;
};
const settingsOf = async (id: string) => (await sql`select * from engagement.nudge_settings where doctor_id = ${id}`)[0];

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [phone(0)], LEARNER_WEB_URL: 'https://app.example.test' }, [{ token: PUSH, value: fakePush }, { token: WHATSAPP, value: whatsappPort }]);
  for (const [n, key] of ['asha', 'binu', 'early', 'ticked', 'twilio', 'endsAt', 'skips'].entries()) await make(key, n + 1);
  // A published note in the doctors' book, so Today has something and the tick sends.
  const admin = await make('admin', 0);
  const book = `notif-book-${run}`;
  await call('PUT', `/v1/admin/content/books/${book}`, { title: 'Notif Textbook', edition: '1e', shortLabel: 'NT1', specialtyId: 'obgyn' }, admin.access);
  await call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin.access);
  const d = structuredClone(fixture);
  d.topic.slug = `notif-a-${run}`;
  d.topic.book = book;
  d.topic.order = 1;
  const imported = await call('POST', '/v1/admin/content/import', d, admin.access);
  expect(imported.status).toBe(200);
  expect((await call('POST', `/v1/admin/content/topics/${d.topic.slug}/publish`, { contentHash: imported.json!.draft.contentHash, note: 'Signed off.' }, admin.access)).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('Me → Notifications (R1-212)', () => {
  it('a new doctor has no reminder, comeback and wins on, no pause, no STOP', async () => {
    const r = await call('GET', '/v1/engagement/notifications', undefined, doctors.asha!.access);
    expect(r).toEqual({ status: 200, json: { reminder: null, comeback: true, wins: true, pausedUntil: null, whatsappStopped: false } });
    expect((await call('GET', '/v1/engagement/notifications', undefined, '')).status).toBe(401);
  });

  it('one save sets the reminder and switches; turning things off is stamped for the report', async () => {
    const d = doctors.asha!;
    const reminder = { time: '07:30', timezone: TZ, push: true, whatsapp: true };
    const on = await call('PUT', '/v1/engagement/notifications', { reminder, comeback: false }, d.access);
    expect(on).toEqual({ status: 200, json: { reminder, comeback: false, wins: true, pausedUntil: null, whatsappStopped: false } });
    expect((await settingsOf(d.id))!.comeback_off_at).toBeInstanceOf(Date);
    const off = await call('PUT', '/v1/engagement/notifications', { reminder: { off: true }, comeback: true, wins: false }, d.access);
    expect(off.json).toMatchObject({ reminder: null, comeback: true, wins: false });
    const s = await settingsOf(d.id);
    expect(s).toMatchObject({ comeback_off_at: null });
    expect(s!.reminder_off_at).toBeInstanceOf(Date);
    expect(s!.wins_off_at).toBeInstanceOf(Date);
    expect((await call('PUT', '/v1/engagement/notifications', { wins: 'yes' }, d.access)).status).toBe(400);
    expect((await call('PUT', '/v1/engagement/notifications', { other: true }, d.access)).status).toBe(400);
  });

  it('a pause for a day or a week shows its end; resuming clears it', async () => {
    const d = doctors.binu!;
    const before = Date.now();
    const day = await call('POST', '/v1/engagement/pause', { for: 'day' }, d.access);
    expect(day.status).toBe(200);
    const until = Date.parse(day.json!.pausedUntil as string);
    // At her reminder time a day or more away, or on the hour with no reminder (domain/pause.test.ts has the cases).
    expect(until - before).toBeGreaterThanOrEqual(24 * 3_600_000 - 5_000);
    expect(until - before).toBeLessThanOrEqual(48 * 3_600_000 + 5_000);
    // Binu has no reminder yet: on the hour in her zone.
    expect(hhmm(new Date(until), TZ).endsWith(':00')).toBe(true);
    const week = await call('POST', '/v1/engagement/pause', { for: 'week' }, d.access);
    expect(Date.parse(week.json!.pausedUntil as string) - before).toBeGreaterThan(6 * 24 * 3_600_000);
    expect((await call('POST', '/v1/engagement/pause', { for: 'month' }, d.access)).status).toBe(400);
    expect((await call('DELETE', '/v1/engagement/pause', undefined, d.access)).json!.pausedUntil).toBeNull();
    // A pause that has ended reads as no pause.
    await sql`update engagement.nudge_settings set paused_until = now() - interval '1 minute' where doctor_id = ${d.id}`;
    expect((await call('GET', '/v1/engagement/notifications', undefined, d.access)).json!.pausedUntil).toBeNull();
  });

  it('STOP on WhatsApp turns her WhatsApp reminder off (push stays); only START brings it back', async () => {
    const d = doctors.binu!;
    const reminder = { time: '20:00', timezone: TZ, push: true, whatsapp: true };
    await call('PUT', '/v1/engagement/notifications', { reminder }, d.access);
    expect(await reply(d.phone, 'Stop')).toBe(204);
    let s = (await call('GET', '/v1/engagement/notifications', undefined, d.access)).json!;
    expect(s).toMatchObject({ reminder: { ...reminder, whatsapp: false }, whatsappStopped: true });
    // A save that asks for WhatsApp (a screen opened before the STOP) keeps it off: only START brings it back (review M2).
    s = (await call('PUT', '/v1/engagement/notifications', { reminder }, d.access)).json!;
    expect(s).toMatchObject({ reminder: { ...reminder, whatsapp: false }, whatsappStopped: true });
    expect(await reply(d.phone, 'START')).toBe(204);
    s = (await call('GET', '/v1/engagement/notifications', undefined, d.access)).json!;
    expect(s).toMatchObject({ reminder, whatsappStopped: false });
  });

  it('believes no unsigned message, and ignores other words and unknown numbers', async () => {
    const d = doctors.early!;
    const reminder = { time: '06:00', timezone: TZ, push: false, whatsapp: true };
    await call('PUT', '/v1/engagement/notifications', { reminder }, d.access);
    expect(await reply(d.phone, 'STOP', false)).toBe(401);
    expect(await reply(d.phone, 'please stop sending')).toBe(204);
    expect(await reply('+919999999999', 'STOP')).toBe(204);
    expect((await call('GET', '/v1/engagement/notifications', undefined, d.access)).json).toMatchObject({ reminder, whatsappStopped: false });
    // START with no reminder set sets no reminder; it only clears the STOP mark.
    const asha = doctors.asha!;
    expect(await reply(asha.phone, 'STOP')).toBe(204);
    expect((await call('GET', '/v1/engagement/notifications', undefined, asha.access)).json).toMatchObject({ reminder: null, whatsappStopped: true });
    expect(await reply(asha.phone, 'START')).toBe(204);
    expect((await call('GET', '/v1/engagement/notifications', undefined, asha.access)).json).toMatchObject({ reminder: null, whatsappStopped: false });
    // A signed message from a sender that is not a phone number is answered 204 and ignored.
    const odd = { AccountSid: TWILIO.accountSid, MessageSid: `SModd${run}`, From: 'whatsapp:12345', To: TWILIO.from, Body: 'STOP' };
    const res = await inject('POST', '/v1/messaging/whatsapp/inbound', new URLSearchParams(odd).toString(), { 'content-type': 'application/x-www-form-urlencoded', 'x-twilio-signature': twilioSignature(TWILIO.authToken, INBOUND, odd) });
    expect(res.statusCode).toBe(204);
  });

  it('the tick sends no WhatsApp reminder after STOP, even if the old reminder screen turns WhatsApp back on', async () => {
    const d = doctors.ticked!;
    const reminder = { time: hhmm(new Date(T0.getTime() - 5 * MIN), calm), timezone: calm, push: false, whatsapp: true };
    await call('PUT', '/v1/engagement/notifications', { reminder }, d.access);
    await sql`update path.profiles set reminder_set_at = now() - interval '2 days' where doctor_id = ${d.id}`;
    expect(await reply(d.phone, 'STOP')).toBe(204);
    // The shipped app's Me → Reminder still saves through path's own route, which knows nothing of the STOP.
    expect((await call('PUT', '/v1/path/reminder', reminder, d.access)).status).toBe(200);
    await sql`update path.profiles set reminder_set_at = now() - interval '2 days' where doctor_id = ${d.id}`;
    await app.get(RemindersService).tick(T0);
    expect(whatsapped).not.toContain(d.phone);
    expect((await sql`select status, code from engagement.reminders where doctor_id = ${d.id}`)[0]).toMatchObject({ status: 'skipped', code: 'NO_CHANNEL' });
  });

  it('Twilio refusing a reminder as opted out (21610) marks her STOP and turns WhatsApp off', async () => {
    const d = doctors.twilio!;
    const reminder = { time: hhmm(new Date(T0.getTime() - 5 * MIN), calm), timezone: calm, push: true, whatsapp: true };
    await call('PUT', '/v1/engagement/notifications', { reminder }, d.access);
    await sql`update path.profiles set reminder_set_at = now() - interval '2 days' where doctor_id = ${d.id}`;
    optedOutAtTwilio.add(d.phone);
    await app.get(RemindersService).tick(T0);
    expect(whatsapped).toContain(d.phone);
    expect((await call('GET', '/v1/engagement/notifications', undefined, d.access)).json).toMatchObject({ reminder: { ...reminder, whatsapp: false }, whatsappStopped: true });
  });
  it('a pause skips the reminders inside it, and the reminder due at its end is sent', async () => {
    const pauses = app.get(NotificationsService);
    const due = new Date(T0.getTime() - 5 * MIN);
    const reminder = { time: hhmm(due, calm), timezone: calm, push: true, whatsapp: false };
    for (const d of [doctors.endsAt!, doctors.skips!]) {
      await call('PUT', '/v1/engagement/notifications', { reminder }, d.access);
      await sql`update path.profiles set reminder_set_at = now() - interval '3 days' where doctor_id = ${d.id}`;
      expect((await call('POST', '/v1/messaging/devices', { platform: 'android', token: `ExponentPushToken[notif${run}${d.id.slice(0, 8)}]` }, d.access)).status).toBeLessThan(300);
    }
    // Paused a day and an hour before today's reminder: the first reminder a day away is today's, so it comes.
    const ends = await pauses.pause(doctors.endsAt!.id, { for: 'day' }, new Date(due.getTime() - 25 * 60 * MIN));
    expect(Date.parse(ends.pausedUntil!)).toBe(due.getTime());
    // Paused a minute less than a day before it: today's reminder falls inside the pause, tomorrow's is the end.
    const skips = await pauses.pause(doctors.skips!.id, { for: 'day' }, new Date(due.getTime() - 24 * 60 * MIN + MIN));
    expect(Date.parse(skips.pausedUntil!)).toBe(due.getTime() + 24 * 60 * MIN);
    await app.get(RemindersService).tick(T0);
    expect((await sql`select status from engagement.reminders where doctor_id = ${doctors.endsAt!.id}`)[0]).toMatchObject({ status: 'sent' });
    expect(await sql`select 1 from engagement.reminders where doctor_id = ${doctors.skips!.id}`).toHaveLength(0);
    // Moving the reminder while paused moves the end to the new time on the day it was to end (review M1).
    const later = { ...reminder, time: hhmm(new Date(due.getTime() + 60 * MIN), calm) };
    const moved = (await call('PUT', '/v1/engagement/notifications', { reminder: later }, doctors.skips!.access)).json!;
    expect(Date.parse(moved.pausedUntil as string)).toBe(due.getTime() + 25 * 60 * MIN);
  });

  it('the report counts who switched each kind off in the window and is still off, and STOP replies', async () => {
    expect(await reply(doctors.early!.phone, 'STOP')).toBe(204);
    const r = await app.get(NudgeReportService).report(1);
    const kind = (k: string) => r.kinds.find((x) => x.kind === k)!;
    // Asha turned her reminder and wins off (other suites may add their own doctors to the same window).
    expect(kind('reminder').switchedOff).toBeGreaterThanOrEqual(1);
    expect(kind('win').switchedOff).toBeGreaterThanOrEqual(1);
    expect(r.whatsappStopped).toBeGreaterThanOrEqual(1);
    const later = await app.get(NudgeReportService).report(1, new Date(Date.now() + 3 * 24 * 3_600_000));
    expect(later.kinds.find((x) => x.kind === 'win')!.switchedOff).toBe(0);
  });
});
