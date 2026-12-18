import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TwilioWhatsAppAdapter, twilioSignature } from '../src/adapters/twilio/twilio-whatsapp.adapter';
import { RemindersService } from '../src/modules/engagement';
import { NudgeReportService } from '../src/modules/engagement/service/nudge-report.service';
import { ReceiptStamps } from '../src/modules/engagement/service/receipt-stamps.service';
import { PUSH, ReminderDeliveryService, WHATSAPP, type PushMessage, type PushPort, type PushReceipt } from '../src/modules/messaging';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+9197${n}${run.slice(1)}`;
const book = `rcpt-book-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const MIN = 60_000;
const CB = 'https://core.example.test/v1/messaging/whatsapp/status';

/** Push: each ticket is named after its token; receipts answer from `receipts` (a ticket left out has none yet). */
const pushed: PushMessage[] = [];
const receipts = new Map<string, PushReceipt>();
const fakePush: PushPort = {
  send: (ms) => (pushed.push(...ms), Promise.resolve(ms.map((m) => ({ ok: true as const, id: `tk-${m.to}` })))),
  receipts: (ids) => Promise.resolve(new Map(ids.flatMap((i) => (receipts.has(i) ? [[i, receipts.get(i)!] as const] : [])))),
};
/** WhatsApp: the real Twilio adapter (its signature check included) over a fake Twilio that answers with a SID. */
let sids = 0;
const twilio = (async () => new Response(JSON.stringify({ sid: `SM${run}${++sids}`, status: 'queued' }), { status: 201 })) as unknown as typeof fetch;
const whatsapp = new TwilioWhatsAppAdapter({ accountSid: 'AC123', authToken: 'tok', from: 'whatsapp:+14155238886', contentSid: 'HX0123456789abcdef0123456789abcdef', statusCallback: CB }, twilio);

let app: NestFastifyApplication;
let sql: postgres.Sql;

const call = async (method: Method, path: string, body: unknown, token: string) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.body ? (res.json() as Json) : null };
};
const signIn = async (p: string): Promise<{ access: string; id: string }> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json!;
  return { access: s.accessToken as string, id: s.doctor.id as string };
};
const postStatus = async (fields: Record<string, string>, signature: string | null) => {
  const res = await app.getHttpAdapter().getInstance().inject({
    method: 'POST',
    url: '/v1/messaging/whatsapp/status',
    payload: new URLSearchParams(fields).toString(),
    headers: { 'content-type': 'application/x-www-form-urlencoded', ...(signature ? { 'x-twilio-signature': signature } : {}) },
  });
  return res.statusCode;
};
const hhmm = (t: Date, tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
const T0 = new Date(Math.floor(Date.now() / MIN) * MIN);
const at = (minutes: number) => new Date(T0.getTime() + minutes * MIN);
const calm = ['Asia/Kolkata', 'Europe/London', 'America/Los_Angeles', 'Asia/Tokyo', 'America/Sao_Paulo', 'Australia/Sydney'].find((z) => {
  const h = Number(hhmm(T0, z).slice(0, 2));
  return h >= 10 && h <= 19;
})!;

const doctors: Record<string, { access: string; id: string }> = {};
const token = (key: string) => `ExponentPushToken[rcpt${key}${run}]`;
const make = async (key: string, n: number, devices: string[], wa: boolean) => {
  const d = (doctors[key] = await signIn(phone(n)));
  await call('PATCH', '/v1/me', { displayName: `Receipt ${key}` }, d.access);
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, d.access);
  expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: calm }, d.access)).status).toBe(200);
  for (const t of devices) expect((await call('POST', '/v1/messaging/devices', { platform: 'android', token: token(t) }, d.access)).status).toBe(200);
  expect((await call('PUT', '/v1/path/reminder', { time: hhmm(at(-5), calm), timezone: calm, push: true, whatsapp: wa }, d.access)).status).toBe(200);
  await sql`update path.profiles set reminder_set_at = now() - interval '2 days' where doctor_id = ${d.id}`;
};
const rowOf = async (key: string) => (await sql`select id, status, push_receipt, whatsapp_receipt from engagement.reminders where doctor_id = ${doctors[key]!.id}`)[0]!;
const deliveriesOf = (key: string) => sql`select channel, provider_id, ref, token, status, final_at, reported_at from messaging.deliveries where doctor_id = ${doctors[key]!.id} order by channel, provider_id`;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [phone(0)], LEARNER_WEB_URL: 'https://app.example.test' }, [{ token: PUSH, value: fakePush }, { token: WHATSAPP, value: whatsapp }]);
  const admin = (await signIn(phone(0))).access;
  await call('PATCH', '/v1/me', { displayName: 'Receipt Admin' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}`, { title: 'Receipt Textbook', edition: '1e', shortLabel: 'RC1', specialtyId: 'obgyn' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  const d = structuredClone(fixture);
  d.topic.slug = `rcpt-a-${run}`;
  d.topic.book = book;
  d.topic.order = 1;
  const imported = await call('POST', '/v1/admin/content/import', d, admin);
  expect(imported.status).toBe(200);
  expect((await call('POST', `/v1/admin/content/topics/${d.topic.slug}/publish`, { contentHash: imported.json!.draft.contentHash, note: 'Signed off.' }, admin)).status).toBe(200);
  // "one": two phones (one of them dead) and WhatsApp. "two": one phone that never gets a receipt.
  await make('one', 1, ['one-a', 'one-dead'], true);
  await make('two', 2, ['two-a'], false);
  // Registered before the reminder went (the tick's minute is rounded down, so say so in the rows).
  await sql`update messaging.push_devices set last_seen_at = ${at(-60)} where doctor_id in ${sql([doctors.one!.id, doctors.two!.id])}`;
  await app.get(RemindersService).tick(at(0));
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('delivery receipts (R1-211 part 2)', () => {
  it('records every message a provider took, with its ticket or SID and the message id', async () => {
    const one = await rowOf('one');
    expect(one.status).toBe('sent');
    const rows = await deliveriesOf('one');
    expect(rows.map((r) => [r.channel, r.provider_id, r.ref, r.token, r.status])).toEqual([
      ['push', `tk-${token('one-a')}`, one.id, token('one-a'), 'accepted'],
      ['push', `tk-${token('one-dead')}`, one.id, token('one-dead'), 'accepted'],
      ['whatsapp', `SM${run}1`, one.id, null, 'accepted'],
    ]);
  });

  it('a signed Twilio status settles the WhatsApp message; an unsigned or forged one is refused and changes nothing', async () => {
    const sid = `SM${run}1`;
    const sent = { AccountSid: 'AC123', MessageSid: sid, MessageStatus: 'sent' };
    expect(await postStatus(sent, twilioSignature('tok', CB, sent))).toBe(204);
    const delivered = { AccountSid: 'AC123', MessageSid: sid, MessageStatus: 'delivered' };
    expect(await postStatus(delivered, null)).toBe(401);
    expect(await postStatus(delivered, twilioSignature('wrong', CB, delivered))).toBe(401);
    expect((await deliveriesOf('one')).find((r) => r.channel === 'whatsapp')!.status).toBe('accepted');
    expect(await postStatus(delivered, twilioSignature('tok', CB, delivered))).toBe(204);
    // A later "read" (or a replay) does not change a settled message.
    const failed = { AccountSid: 'AC123', MessageSid: sid, MessageStatus: 'failed', ErrorCode: '63003' };
    expect(await postStatus(failed, twilioSignature('tok', CB, failed))).toBe(204);
    expect((await deliveriesOf('one')).find((r) => r.channel === 'whatsapp')!.status).toBe('DELIVERED');
  });

  it('Expo receipts settle push tickets; a dead token is deleted; DELIVERED reaches the message row', async () => {
    receipts.set(`tk-${token('one-a')}`, { ok: true });
    receipts.set(`tk-${token('one-dead')}`, { ok: false, code: 'DEVICE_NOT_REGISTERED' });
    // Too soon (under 15 minutes): nothing is asked for.
    await app.get(ReceiptStamps).sweep(at(10));
    expect((await deliveriesOf('one')).filter((r) => r.status === 'accepted').map((r) => r.channel)).toEqual(['push', 'push']);
    await app.get(ReceiptStamps).sweep(at(20));
    const rows = await deliveriesOf('one');
    expect(rows.map((r) => r.status)).toEqual(['DELIVERED', 'DEVICE_NOT_REGISTERED', 'DELIVERED']);
    expect(rows.every((r) => r.reported_at instanceof Date)).toBe(true);
    expect(await sql`select token from messaging.push_devices where token = ${token('one-dead')}`).toHaveLength(0);
    expect(await sql`select token from messaging.push_devices where token = ${token('one-a')}`).toHaveLength(1);
    // A dead receipt does not delete a token the app registered again after the message went (review M4).
    await sql`insert into messaging.push_devices (doctor_id, platform, token, last_seen_at) values (${doctors.one!.id}, 'android', ${'ExponentPushToken[again' + run + ']'}, ${at(30)})`;
    await sql`insert into messaging.deliveries (channel, provider_id, doctor_id, token, sent_at) values ('push', ${'again-' + run}, ${doctors.one!.id}, ${'ExponentPushToken[again' + run + ']'}, ${at(5)})`;
    receipts.set(`again-${run}`, { ok: false, code: 'DEVICE_NOT_REGISTERED' });
    await app.get(ReceiptStamps).sweep(at(40));
    expect(await sql`select token from messaging.deliveries where provider_id = ${'again-' + run} and status = 'DEVICE_NOT_REGISTERED'`).toHaveLength(1);
    expect(await sql`select token from messaging.push_devices where token = ${'ExponentPushToken[again' + run + ']'}`).toHaveLength(1);
    // One device got it and the other was dead: the message reached her.
    expect(await rowOf('one')).toMatchObject({ push_receipt: 'DELIVERED', whatsapp_receipt: 'DELIVERED' });
    expect((await rowOf('two')).push_receipt).toBeNull();
  });

  it('a ticket with no receipt after 24 hours is NO_RECEIPT; the report counts what reached a phone', async () => {
    await app.get(ReceiptStamps).sweep(at(24 * 60 + 30));
    expect((await deliveriesOf('two')).map((r) => r.status)).toEqual(['NO_RECEIPT']);
    expect((await rowOf('two')).push_receipt).toBe('NO_RECEIPT');
    const report = await app.get(NudgeReportService).report(2, at(24 * 60 + 31));
    const reminder = report.kinds.find((k) => k.kind === 'reminder')!;
    expect(reminder.pushDelivered).toBeGreaterThanOrEqual(1);
    expect(reminder.whatsappDelivered).toBeGreaterThanOrEqual(1);
    const mine = await sql`select count(*)::int as n from engagement.reminders where doctor_id in ${sql([doctors.one!.id, doctors.two!.id])} and push_receipt = 'DELIVERED'`;
    expect(mine[0]!.n).toBe(1);
  });

  it('a WhatsApp status that comes before its message is recorded is kept, and joined to it when it is', async () => {
    const two = doctors.two!;
    const [msg] = await sql`insert into engagement.reminders (doctor_id, reading_day, due_at, status, kind) values (${two.id}, '2001-01-03', ${at(0)}, 'sent', 'reminder') returning id`;
    const sid = `SM${run}${sids + 1}`; // the next SID the fake Twilio gives
    const failed = { AccountSid: 'AC123', MessageSid: sid, MessageStatus: 'undelivered', ErrorCode: '63003' };
    expect(await postStatus(failed, twilioSignature('tok', CB, failed))).toBe(204);
    expect(await sql`select doctor_id, status from messaging.deliveries where provider_id = ${sid}`).toEqual([{ doctor_id: null, status: 'WHATSAPP_INVALID_NUMBER' }]);
    expect(await app.get(ReminderDeliveryService).whatsapp({ doctorId: two.id, phone: '+919700000000', variables: {}, ref: msg!.id as string }, at(30))).toBe('SENT');
    const [row] = await sql`select doctor_id, ref, status from messaging.deliveries where provider_id = ${sid}`;
    expect(row).toEqual({ doctor_id: two.id, ref: msg!.id, status: 'WHATSAPP_INVALID_NUMBER' });
    await app.get(ReceiptStamps).sweep(at(31));
    expect((await sql`select whatsapp_receipt from engagement.reminders where id = ${msg!.id}`)[0]!.whatsapp_receipt).toBe('WHATSAPP_INVALID_NUMBER');
  });

  it('across sweeps: a failure from one phone is stamped first, and a later DELIVERED from another wins', async () => {
    const two = doctors.two!;
    const [msg] = await sql`insert into engagement.reminders (doctor_id, reading_day, due_at, status, kind) values (${two.id}, '2001-01-04', ${at(0)}, 'sent', 'reminder') returning id`;
    const sent = at(2 * 24 * 60);
    await sql`insert into messaging.deliveries (channel, provider_id, ref, doctor_id, token, sent_at) values
      ('push', ${`p1-${run}`}, ${msg!.id}, ${two.id}, 'x1', ${sent}), ('push', ${`p2-${run}`}, ${msg!.id}, ${two.id}, 'x2', ${sent})`;
    receipts.set(`p1-${run}`, { ok: false, code: 'PUSH_REFUSED' });
    await app.get(ReceiptStamps).sweep(at(2 * 24 * 60 + 20));
    expect((await sql`select push_receipt from engagement.reminders where id = ${msg!.id}`)[0]!.push_receipt).toBe('PUSH_REFUSED');
    receipts.set(`p2-${run}`, { ok: true });
    await app.get(ReceiptStamps).sweep(at(2 * 24 * 60 + 30));
    expect((await sql`select push_receipt from engagement.reminders where id = ${msg!.id}`)[0]!.push_receipt).toBe('DELIVERED');
  });
});
