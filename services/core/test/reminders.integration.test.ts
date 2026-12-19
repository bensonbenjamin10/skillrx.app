import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { readingDate, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RemindersService } from '../src/modules/engagement';
import { dueTimes, windowTimes } from '../src/modules/engagement/domain/schedule';
import { REMINDER_LOG, type ReminderLog } from '../src/modules/engagement/repository/reminders';
import { PUSH, WHATSAPP, type PushMessage, type PushPort, type WhatsAppPort } from '../src/modules/messaging';
import { ReminderAudienceService } from '../src/modules/path';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+919${n < 10 ? `7${n}` : n}${run.slice(1)}`;
const book = `reminder-book-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const MIN = 60_000;

/** The fakes behind the push and WhatsApp ports: they record what was sent, and a token named "dead" is unregistered. */
const pushed: PushMessage[] = [];
const fakePush: PushPort = {
  send: (ms) => {
    pushed.push(...ms);
    return Promise.resolve(ms.map((m) => (m.to.includes('dead') ? { ok: false, code: 'DEVICE_NOT_REGISTERED' } : { ok: true })));
  },
  receipts: () => Promise.resolve(new Map()),
};
const whatsapped: Array<{ phone: string; variables: Record<string, string> }> = [];
const fakeWhatsApp: WhatsAppPort = {
  sendReminder: (p, variables) => {
    whatsapped.push({ phone: p, variables: { ...variables } });
    return Promise.resolve({ ok: true });
  },
  readStatus: () => null,
  readInbound: () => null,
};

let app: NestFastifyApplication; // replica A, with WhatsApp configured
let replica: NestFastifyApplication; // replica B: the same database, ticking at the same moments
let noWhatsApp: NestFastifyApplication; // WhatsApp not configured
let sql: postgres.Sql;
let admin = '';

const call = async (method: Method, path: string, body: unknown, token: string, on = app) => {
  const res = await on.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<{ access: string; refresh: string; id: string }> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json;
  return { access: s.accessToken as string, refresh: s.refreshToken as string, id: s.doctor.id as string };
};

/** The wall-clock "HH:MM" in `tz` at `t`. */
const hhmm = (t: Date, tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
const hourIn = (t: Date, tz: string) => Number(hhmm(t, tz).slice(0, 2));
/** The clock every tick reads: the real minute, so Today plans against the doctors' real finishes. */
const T0 = new Date(Math.floor(Date.now() / MIN) * MIN);
const at = (minutes: number) => new Date(T0.getTime() + minutes * MIN);
/** A zone where it is mid-day now, so three hours either way cross neither midnight nor the 4 am day turn. */
const calm = ['Asia/Kolkata', 'Europe/London', 'America/Los_Angeles', 'Asia/Tokyo', 'America/Sao_Paulo', 'Australia/Sydney'].find((z) => {
  const h = hourIn(T0, z);
  return h >= 10 && h <= 19;
})!;

interface Doc {
  name: string;
  phone: string;
  access: string;
  refresh: string;
  id: string;
}
const doctors: Record<string, Doc> = {};
const make = async (key: string, n: number, name: string, reminder: Json | null, pushTokens: string[] = []) => {
  const p = phone(n);
  const s = await signIn(p);
  const d = (doctors[key] = { name, phone: p, ...s });
  await call('PATCH', '/v1/me', { displayName: name }, d.access);
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, d.access);
  expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: reminder?.timezone ?? 'Asia/Kolkata' }, d.access)).status).toBe(200);
  for (const token of pushTokens) expect((await call('POST', '/v1/messaging/devices', { platform: 'android', token }, d.access)).status).toBe(200);
  if (reminder) expect((await call('PUT', '/v1/path/reminder', reminder, d.access)).status).toBe(200);
  return d;
};
const tick = (now: Date, on = app) => on.get(RemindersService).tick(now);
const pushesTo = (token: string) => pushed.filter((m) => m.to === token);
const whatsappsTo = (d: Doc) => whatsapped.filter((w) => w.phone === d.phone);
const rowOf = async (d: Doc) => (await sql`select id, reading_day::text, status, code, push_outcome, whatsapp_outcome, kind from engagement.reminders where doctor_id = ${d.id}`)[0];
const token = (key: string) => `ExponentPushToken[rem${key}${run}]`;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  const env = { DATABASE_URL: url, ADMIN_PHONES: [phone(0)], LEARNER_WEB_URL: 'https://app.example.test/' };
  app = await buildTestApp(env, [{ token: PUSH, value: fakePush }, { token: WHATSAPP, value: fakeWhatsApp }]);
  replica = await buildTestApp(env, [{ token: PUSH, value: fakePush }, { token: WHATSAPP, value: fakeWhatsApp }]);
  noWhatsApp = await buildTestApp(env, [{ token: PUSH, value: fakePush }, { token: WHATSAPP, value: null }]);
  admin = (await signIn(phone(0))).access;
  await call('PATCH', '/v1/me', { displayName: 'Reminder Admin' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}`, { title: 'Reminder Textbook', edition: '1e', shortLabel: 'RM1', specialtyId: 'obgyn' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  for (const [n, slug] of [`reminder-a-${run}`, `reminder-b-${run}`].entries()) {
    const d = structuredClone(fixture);
    d.topic.slug = slug;
    d.topic.book = book;
    d.topic.order = n + 1;
    const imported = await call('POST', '/v1/admin/content/import', d, admin);
    expect(imported.status).toBe(200);
    expect((await call('POST', `/v1/admin/content/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Signed off.' }, admin)).status).toBe(200);
  }

  const soon = at(10);
  await make('asha', 1, 'Asha Rao', { time: hhmm(soon, 'Asia/Kolkata'), timezone: 'Asia/Kolkata', push: true, whatsapp: true }, [token('asha'), token('ashadead')]);
  await make('ben', 2, 'Ben', { time: hhmm(soon, 'America/Los_Angeles'), timezone: 'America/Los_Angeles', push: false, whatsapp: true });
  await make('off', 3, 'Off Doctor', { time: hhmm(soon, 'Asia/Kolkata'), timezone: 'Asia/Kolkata', push: true, whatsapp: true }, [token('off')]);
  await call('PUT', '/v1/path/reminder', { off: true }, doctors.off!.access);
  await make('done', 4, 'Done Doctor', { time: hhmm(soon, calm), timezone: calm, push: true, whatsapp: false }, [token('done')]);
  await make('nodevice', 5, 'Nodevice', { time: hhmm(soon, calm), timezone: calm, push: true, whatsapp: false });
  await make('late', 6, 'Late', { time: hhmm(at(-90), calm), timezone: calm, push: true, whatsapp: false }, [token('late')]);
  await make('toolate', 7, 'Toolate', { time: hhmm(at(-130), calm), timezone: calm, push: true, whatsapp: false }, [token('toolate')]);
  await make('race', 8, 'Race', { time: hhmm(at(70), calm), timezone: calm, push: true, whatsapp: true }, [token('race')]);
  await make('cara', 9, 'Cara', { time: hhmm(at(80), calm), timezone: calm, push: false, whatsapp: true });
  await make('dst', 10, 'Dst', { time: '02:30', timezone: 'America/New_York', push: true, whatsapp: false });
  await make('justset', 11, 'Justset', { time: hhmm(at(-1), calm), timezone: calm, push: true, whatsapp: false }, [token('justset')]);
  await make('crash', 12, 'Dr Crash Rao', { time: hhmm(at(30), calm), timezone: calm, push: true, whatsapp: false }, [token('crash')]);
  await make('midsend', 13, 'Midsend', { time: hhmm(at(30), calm), timezone: calm, push: true, whatsapp: false }, [token('midsend')]);
  await make('fresh', 14, 'Fresh', { time: hhmm(at(30), calm), timezone: calm, push: true, whatsapp: false }, [token('fresh')]);
  // The late doctors set their reminder yesterday (a time set after it passed today would wait for tomorrow).
  for (const k of ['late', 'toolate']) await sql`update path.profiles set reminder_set_at = now() - interval '1 day' where doctor_id = ${doctors[k]!.id}`;

  // The done doctor finishes today's topic: Today has nothing left (a 15-minute day holds one 12-minute topic).
  const done = doctors.done!;
  const slug = (await call('GET', '/v1/today', undefined, done.access)).json.today.session.topic.slug as string;
  const blocks = (await call('GET', `/v1/topics/${slug}`, undefined, done.access)).json.blocks as Json[];
  const now = new Date().toISOString();
  expect((await call('PUT', `/v1/learning/topics/${slug}/position`, { blockId: blocks.at(-1)!.id, at: now, sentAt: now }, done.access)).status).toBe(200);
  expect((await call('POST', `/v1/learning/topics/${slug}/complete`, {}, done.access)).status).toBe(200);
  expect((await call('GET', '/v1/today', undefined, done.access)).json.today.status).toBe('doneToday');
});
afterAll(async () => {
  await app?.close();
  await replica?.close();
  await noWhatsApp?.close();
  await sql?.end();
});

describe('Rx reminds each doctor at their own time, once a reading day, only when there is something to do', () => {
  it('1. before the time: nothing is sent and nothing is claimed', async () => {
    await tick(at(5));
    expect(pushesTo(token('asha'))).toEqual([]);
    expect(whatsappsTo(doctors.asha!)).toEqual([]);
    expect(await rowOf(doctors.asha!)).toBeUndefined();
  });

  it('2. a missed reminder is sent up to two hours late, never later', async () => {
    await tick(at(0));
    expect(pushesTo(token('late'))).toHaveLength(1);
    expect(await rowOf(doctors.late!)).toMatchObject({ status: 'sent', code: 'REMINDER_SENT', push_outcome: 'SENT' });
    expect(pushesTo(token('toolate'))).toEqual([]);
    expect(await rowOf(doctors.toolate!)).toBeUndefined();
  });

  it('2b. a time set after it had passed today does not fire within the minute: it starts tomorrow', async () => {
    expect(pushesTo(token('justset'))).toEqual([]);
    expect(await rowOf(doctors.justset!)).toBeUndefined();
  });

  it('3. at the time, in India and behind UTC: push and WhatsApp from the doctor’s real Today, linking to Today', async () => {
    await tick(at(10));
    const asha = doctors.asha!;
    const [p] = pushesTo(token('asha'));
    // Both links carry the message's id (R1-211): the row's own id.
    const id = (await rowOf(asha))!.id as string;
    expect(p).toMatchObject({ title: 'Your time with Rx', data: { url: '/today', m: id } });
    expect(p!.body).toMatch(/^Dr Asha, today: .+ · \d+ min$/);
    const [w] = whatsappsTo(asha);
    expect(w!.variables).toEqual({ '1': 'Dr Asha', '2': p!.body.replace('Dr Asha, today: ', ''), '3': `https://app.example.test/today?m=${id}` });
    expect(await rowOf(asha)).toMatchObject({ status: 'sent', push_outcome: 'SENT', whatsapp_outcome: 'SENT', kind: 'reminder' });
    // Los Angeles: WhatsApp only, on the doctor's own reading day there.
    expect(whatsappsTo(doctors.ben!)).toHaveLength(1);
    expect(await rowOf(doctors.ben!)).toMatchObject({ status: 'sent', push_outcome: null, whatsapp_outcome: 'SENT' });
    const laDay = readingDate(at(10), 'America/Los_Angeles');
    expect((await rowOf(doctors.ben!))!.reading_day).toBe(laDay);
  });

  it('3b. a claim that never reached a vendor (the process died) is claimed again once stale; one mid-send is never retried', async () => {
    const day = readingDate(at(30), calm);
    const row = (d: Doc, status: string, claimedAt: Date) =>
      sql`insert into engagement.reminders (doctor_id, reading_day, due_at, claimed_at, status) values (${d.id}, ${day}, ${at(30)}, ${claimedAt}, ${status})`;
    await row(doctors.crash!, 'claimed', at(24)); // six minutes before the tick: stale
    await row(doctors.midsend!, 'sending', at(24)); // a vendor may have it
    await row(doctors.fresh!, 'claimed', at(28)); // two minutes: maybe still being sent by a live process
    await tick(at(30));
    expect(pushesTo(token('crash'))).toHaveLength(1);
    expect(pushesTo(token('crash'))[0]!.body).toMatch(/^Dr Crash, today: /);
    expect(await rowOf(doctors.crash!)).toMatchObject({ status: 'sent', push_outcome: 'SENT' });
    expect(pushesTo(token('midsend'))).toEqual([]);
    expect(await rowOf(doctors.midsend!)).toMatchObject({ status: 'sending' });
    expect(pushesTo(token('fresh'))).toEqual([]);
    expect(await rowOf(doctors.fresh!)).toMatchObject({ status: 'claimed' });
  });

  it('3c. the audience lookup on a spring-forward night finds a 02:30 reminder the clocks skipped', async () => {
    const now = new Date('2026-03-08T07:30:00Z'); // 03:30 EDT, an hour after 02:30 would have been
    const listed = await app.get(ReminderAudienceService).at('America/New_York', windowTimes(now, 'America/New_York'));
    const dst = listed.find((x) => x.doctorId === doctors.dst!.id);
    expect(dst).toMatchObject({ time: '02:30' });
    expect(dueTimes(now, 'America/New_York', [dst!.time]).get('02:30')).toEqual({ readingDay: '2026-03-07', dueAt: now });
  });

  it('4. a token Expo reports dead is removed; the reminder still counts as sent by the live device', async () => {
    expect(pushesTo(token('ashadead'))).toHaveLength(1);
    expect(await sql`select 1 from messaging.push_devices where token = ${token('ashadead')}`).toHaveLength(0);
    expect(await sql`select 1 from messaging.push_devices where token = ${token('asha')}`).toHaveLength(1);
  });

  it('5. done for today: no reminder; reminder off: nothing at all; push chosen with no device: skipped', async () => {
    expect(pushesTo(token('done'))).toEqual([]);
    expect(await rowOf(doctors.done!)).toMatchObject({ status: 'skipped', code: 'NOTHING_TO_DO' });
    expect(pushesTo(token('off'))).toEqual([]);
    expect(whatsappsTo(doctors.off!)).toEqual([]);
    expect(await rowOf(doctors.off!)).toBeUndefined();
    expect(await rowOf(doctors.nodevice!)).toMatchObject({ status: 'skipped', code: 'NO_CHANNEL', push_outcome: 'NO_DEVICE' });
  });

  it('6. exactly one per reading day: later ticks in the window, and a restart, send nothing more', async () => {
    await tick(at(11));
    await tick(at(60));
    await tick(at(10), replica); // a restarted or second process at the same moment
    expect(pushesTo(token('asha'))).toHaveLength(1);
    expect(whatsappsTo(doctors.asha!)).toHaveLength(1);
    expect(whatsappsTo(doctors.ben!)).toHaveLength(1);
    expect(pushesTo(token('late'))).toHaveLength(1);
  });

  it('7. two replicas ticking at once send once; two claims at once, one wins', async () => {
    const [a, b] = await Promise.all([tick(at(70)), tick(at(70), replica)]);
    expect([a.locked, b.locked].filter(Boolean).length).toBeLessThanOrEqual(1);
    expect(pushesTo(token('race'))).toHaveLength(1);
    expect(whatsappsTo(doctors.race!)).toHaveLength(1);
    const store = app.get<ReminderLog>(REMINDER_LOG);
    const one = [{ doctorId: doctors.race!.id, readingDay: '2001-01-01', dueAt: at(0) }];
    const ids = await Promise.all([store.claim(one, at(0), at(-5)), store.claim(one, at(0), at(-5))]);
    expect(ids.filter((m) => m.size).length).toBe(1);
  });

  it('8. WhatsApp not configured: skipped with a typed code, never a failure', async () => {
    await tick(at(80), noWhatsApp);
    expect(whatsappsTo(doctors.cara!)).toEqual([]);
    expect(await rowOf(doctors.cara!)).toMatchObject({ status: 'skipped', code: 'NO_CHANNEL', whatsapp_outcome: 'WHATSAPP_NOT_CONFIGURED' });
  });

  it('9. signing out with the install’s push token stops its reminders; only the signed-out doctor’s own token goes', async () => {
    // Another doctor's session, or none, cannot unregister someone else's device.
    expect((await call('POST', '/v1/auth/sign-out', { refreshToken: doctors.ben!.refresh, pushToken: token('race') }, '')).status).toBe(200);
    await call('POST', '/v1/auth/sign-out', { pushToken: token('race') }, '');
    expect(await sql`select 1 from messaging.push_devices where token = ${token('race')}`).toHaveLength(1);
    const asha = doctors.asha!;
    expect((await call('POST', '/v1/auth/sign-out', { refreshToken: asha.refresh, pushToken: token('asha') }, '')).status).toBe(200);
    expect(await sql`select 1 from messaging.push_devices where token = ${token('asha')}`).toHaveLength(0);
  });
});
