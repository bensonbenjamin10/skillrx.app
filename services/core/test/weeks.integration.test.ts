import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, readingDate, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { workOf } from '../src/modules/engagement/domain/message';
import { dayWord } from '../src/modules/path/domain/weeks-view';
import { PathPlanService } from '../src/modules/path/service/path-plan.service';
import { PLAN_SETTINGS, type PlanSettings } from '../src/modules/path/repository/plan-settings';
import { SwitchService } from '../src/modules/path/service/switch.service';
import { TodayService } from '../src/modules/path/service/today.service';
import { WeeksService } from '../src/modules/path/service/weeks.service';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91921${run.slice(1)}`;
const phones = { meera: `+91922${run.slice(1)}`, plain: `+91923${run.slice(1)}`, paid: `+91924${run.slice(1)}` };
// An Obstetrics book, so other suites' Medicine and Surgery fixtures in the same database stay out of its map.
const book = `weeks-book-${run}`;
const A = '/v1/admin/content';
const CAP = 'community-acquired-pneumonia';
const IE = 'infective-endocarditis';
const AKI = 'acute-kidney-injury';
const DKA = 'diabetic-ketoacidosis';
const W = '/v1/path/weeks';

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
const token: Record<string, string> = {};
const id: Record<string, string> = {};
/** The doctors' reading day today (India), and the days after it. */
let T = '';
const day = (n: number) => addDays(T, n);
/** The same hour, `n` days on: Today and the Path as they will read then. */
const on = (n: number) => new Date(Date.now() + n * 86_400_000);

const call = async (method: Method, path: string, body?: unknown, bearer = token.meera) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: bearer ? { authorization: `Bearer ${bearer}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const publish = async (name: string) => {
  const d = withoutPictures(pack(name));
  d.topic.book = book;
  d.drafting.draftedAt = new Date().toISOString();
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);
};
const finish = async (slug: string, last: string, who: string) => {
  await call('PUT', `/v1/learning/topics/${slug}/position`, { blockId: last, at: new Date().toISOString(), sentAt: new Date().toISOString() }, token[who]);
  expect((await call('POST', `/v1/learning/topics/${slug}/complete`, { readingSeconds: 14 * 60 }, token[who])).status).toBe(200);
};
const weeks = async (who = 'meera') => (await call('GET', W, undefined, token[who])).json.weeks as Json;
const put = (days: Json[], first: Json | null, version: number, who = 'meera') => call('PUT', W, { settings: { days, first }, version }, token[who]);
const plan = async (who = 'meera') => (await call('GET', '/v1/path/plan', undefined, token[who])).json.plan as Json;
const today = async (who = 'meera') => (await call('GET', '/v1/today', undefined, token[who])).json.today as Json;
const todayOn = async (n: number, who = 'meera') => (await app.get(TodayService).today(id[who]!, on(n))).today as Json;
const planOn = async (n: number, who = 'meera') => (await app.get(PathPlanService).plan(id[who]!, on(n))).plan as Json;
const row = async (who: string) => (await sql`select days, firsts, daily_history, version from path.plan_settings where doctor_id = ${id[who]!}`)[0] as Json | undefined;
const order = (p: Json) => (p.weeks as Json[]).flatMap((w) => w.notes as Json[]).map((n) => n.slug as string);
const kidney = { kind: 'part', title: 'Kidney' };

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where slug in (${CAP}, ${IE}, ${AKI}, ${DKA})
       or chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  for (const [who, phone] of Object.entries(phones)) {
    token[who] = await signIn(phone);
    id[who] = (await call('GET', '/v1/me', undefined, token[who])).json.id as string;
  }
  T = readingDate(new Date(), 'Asia/Kolkata');
  await call('PATCH', '/v1/me', { displayName: 'Weeks Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Obstetrics fixture book', edition: '1e', shortLabel: 'OB1', specialtyId: 'obgyn' }, admin);
  for (const [n, title, part] of [[126, 'Pneumonia', 'Infectious diseases'], [128, 'Endocarditis', 'Heart'], [310, 'Acute kidney injury', 'Kidney'], [405, 'Diabetes mellitus', null]] as const)
    expect((await call('PUT', `${A}/books/${book}/chapters/${n}`, { title, pages: { from: n * 7, to: n * 8 + 100 }, part }, admin)).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a resident bends her plan to her weeks: a day off, a short day, a subject first', () => {
  it('needs a signed-in doctor with a finished setup', async () => {
    expect((await call('GET', W, undefined, '')).status).toBe(401);
    expect((await call('PUT', W, { settings: { days: [], first: null }, version: 0 }, '')).status).toBe(401);
    expect(await weeks()).toBeNull();
    expect(await put([{ date: day(1), minutes: 0 }], null, 0)).toMatchObject({ status: 400, json: { error: { code: 'VALIDATION_FAILED' } } });
    expect((await call('POST', `${W}/clear`, { version: 0 })).status).toBe(400);
  });

  it('with nothing set: nothing to show, an ordinary day on Today, and what the guided questions can offer', async () => {
    for (const who of Object.keys(phones)) {
      await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, token[who]);
      expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, token[who])).status).toBe(200);
    }
    for (const name of [CAP, IE, AKI, DKA]) await publish(name);
    const w = await weeks();
    expect(w).toMatchObject({ yourWeeks: null, settings: { days: [], first: null }, version: 0 });
    expect(w.options).toMatchObject({ today: T, from: day(1), to: day(92), dailyMinutes: 30, note: '45 and 60 min need a subscription.' });
    // Free reading is 15 min a day and her daily time is 30: she may set a day off, shorter, or to 30.
    expect((w.options.minutes as Json[]).map((m) => `${m.minutes}${m.allowed ? '' : ' off'}`)).toEqual(['0', '15', '30', '45 off', '60 off']);
    // The first mock is named while it is still ahead (a Sunday three weeks in), not once it has gone by.
    expect(w.options.firstMock > day(20) && w.options.firstMock <= day(27)).toBe(true);
    expect((await app.get(WeeksService).get(id.meera!, on(28))).weeks!.options.firstMock).toBeNull();
    expect(w.options.parts).toEqual([{ title: 'Infectious diseases', unread: 1 }, { title: 'Heart', unread: 1 }, { title: 'Kidney', unread: 1 }]);
    expect((w.options.topics as Json[]).map((t) => `${t.slug}|${t.part}`)).toEqual([`${CAP}|Infectious diseases`, `${IE}|Heart`, `${AKI}|Kidney`, `${DKA}|null`]);
    // Four 14-minute notes at 30 minutes a day: two today, two tomorrow.
    const p = await plan();
    expect([p.finishBy, p.yourWeeks, order(p)]).toEqual([day(1), null, [CAP, IE, AKI, DKA]]);
    const t = await today();
    expect(t.day).toEqual({ minutes: 30, set: false, resumes: null });
    expect((t.week.days as Json[]).every((d) => d.off === false)).toBe(true);
  });

  it('she applies her answers: tomorrow off, 15 min the day after, Kidney first. The Path moves at once and today keeps its topics', async () => {
    const r = await put([{ date: day(2), minutes: 15 }, { date: day(1), minutes: 0 }], kidney, 0);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json).toMatchObject({
      version: 1,
      settings: { days: [{ from: day(1), to: day(1), minutes: 0 }, { from: day(2), to: day(2), minutes: 15 }], first: kidney },
      previous: { days: [], first: null },
      skipped: [],
    });
    expect(r.json.yourWeeks.rows.map((x: Json) => x.value)).toEqual(['Off', '15 min']);
    expect(r.json.yourWeeks.first).toMatchObject({ label: 'Kidney', from: day(1) });
    expect(r.json.yourWeeks.first.line).toMatch(/^Read first, from \w{3} \d{1,2} \w{3}$/);
    expect(r.json.yourWeeks.line).toMatch(/^Your weeks: off on \w{3} \d{1,2} \w{3}, 15 min on \w{3} \d{1,2} \w{3} and 1 more$/);
    // The same on a fresh read, and on the Path with the version a Clear sends.
    expect(await weeks()).toMatchObject({ version: 1, settings: r.json.settings, yourWeeks: r.json.yourWeeks });
    const p = await plan();
    expect(p.yourWeeks).toEqual({ ...r.json.yourWeeks, version: 1 });
    // Today's two topics stay today's; then Kidney comes first, on the short day; the last note the day after.
    expect([order(p), p.finishBy]).toEqual([[CAP, IE, AKI, DKA], day(3)]);
    expect(p.line).toMatch(new RegExp(`^With your new weeks you finish all 4 by ${dayWord(day(3))}, `));
    const t = await today();
    expect(t).toMatchObject({ status: 'ready', session: { topic: { slug: CAP } }, day: { minutes: 30, set: false } });
  });

  it('the same Apply sent again answers the same and changes nothing; another body with that old version is refused', async () => {
    const again = await put([{ date: day(1), minutes: 0 }, { date: day(2), minutes: 15 }], kidney, 0);
    expect(again).toMatchObject({ status: 200, json: { version: 1, previous: { days: [], first: null } } });
    expect(await put([{ date: day(1), minutes: 0 }], kidney, 0)).toMatchObject({ status: 409, json: { error: { code: 'PLAN_CHANGED' } } });
    expect((await call('POST', `${W}/clear`, { version: 0 })).json.error.code).toBe('PLAN_CHANGED');
    expect((await weeks()).version).toBe(1);
  });

  it('refuses what cannot be: a longer day on free reading, a date said twice or too far, a first that is not waiting', async () => {
    const days = [{ date: day(1), minutes: 0 }, { date: day(2), minutes: 15 }];
    expect(await put([...days, { date: day(3), minutes: 45 }], kidney, 1)).toMatchObject({ status: 402, json: { error: { code: 'NEEDS_SUBSCRIPTION' } } });
    expect((await put([...days, { from: day(2), to: day(4), minutes: 0 }], kidney, 1)).json.error).toMatchObject({ code: 'VALIDATION_FAILED' });
    expect((await put([...days, { date: day(93), minutes: 0 }], kidney, 1)).json.error.code).toBe('VALIDATION_FAILED');
    expect((await put([...days, { date: day(3), minutes: 20 }], kidney, 1)).json.error.code).toBe('VALIDATION_FAILED');
    expect((await put([{ from: day(3), to: day(2), minutes: 0 }], kidney, 1)).json.error.code).toBe('VALIDATION_FAILED');
    expect(await put(days, { kind: 'part', title: 'Cardiology' }, 1)).toMatchObject({ status: 409, json: { error: { code: 'WEEKS_STALE' } } });
    expect((await put(days, { kind: 'topic', slug: 'not-a-note-here' }, 1)).json.error.code).toBe('WEEKS_STALE');
    expect(await weeks()).toMatchObject({ version: 1, settings: { days: [{ minutes: 0 }, { minutes: 15 }], first: kidney } });
  });

  it('today is the server’s: a body that names today leaves it alone and says so', async () => {
    const r = await put([{ from: T, to: day(2), minutes: 15 }], kidney, 1);
    expect(r.json).toMatchObject({ version: 2, skipped: [T], settings: { days: [{ from: day(1), to: day(2), minutes: 15 }] } });
    expect((await today()).day).toEqual({ minutes: 30, set: false, resumes: null });
    // Undo: the settings as they were, with the new version.
    const undone = await put(r.json.previous.days, r.json.previous.first, 2);
    expect(undone.json).toMatchObject({ version: 3, settings: { days: [{ from: day(1), to: day(1), minutes: 0 }, { from: day(2), to: day(2), minutes: 15 }], first: kidney } });
  });

  it('two changes at once from two devices: one lands, the other is told the weeks changed', async () => {
    const both = await Promise.all([put([{ date: day(1), minutes: 0 }, { date: day(2), minutes: 15 }, { date: day(9), minutes: 0 }], kidney, 3), put([{ date: day(1), minutes: 0 }, { date: day(2), minutes: 15 }, { date: day(10), minutes: 0 }], kidney, 3)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(both.find((r) => r.status === 409)!.json.error.code).toBe('PLAN_CHANGED');
    // She clears that row: a write without it.
    expect((await put([{ date: day(1), minutes: 0 }, { date: day(2), minutes: 15 }], kidney, 4)).json).toMatchObject({ version: 5 });
  });

  it('tomorrow, the day off: Today asks nothing, offers Kidney for the day after, sends no reminder, and the week shows the rest', async () => {
    await finish(CAP, 'b-cap-summary', 'meera');
    await finish(CAP, 'b-cap-summary', 'plain');
    const t = await todayOn(1);
    expect(t).toMatchObject({ status: 'dayOff', date: day(1), session: null, next: { slug: AKI }, day: { minutes: 0, set: true, resumes: day(2) } });
    expect(workOf(t as never)).toBeNull();
    expect((t.week.days as Json[]).find((d) => d.date === day(1))).toMatchObject({ off: true, active: false });
    // The doctor beside her, with no day set, is asked for her topic as on any day.
    const plain = await todayOn(1, 'plain');
    expect(plain).toMatchObject({ status: 'ready', session: { topic: { slug: IE } }, day: { minutes: 30, set: false, resumes: null } });
    expect(workOf(plain as never)).not.toBeNull();
  });

  it('the short day: one topic, Kidney first; the day off was never counted as behind, and it did not end her streak', async () => {
    const t = await todayOn(2);
    expect(t).toMatchObject({ status: 'ready', onPace: true, session: { topic: { slug: AKI, minutes: 14 } }, day: { minutes: 15, set: true, resumes: null } });
    expect(t.session.reason).toBe('You asked to read Kidney first.');
    expect(t.week.streak).toBe(1);
    const p = await planOn(2);
    expect(p).toMatchObject({ onPace: true, behind: 0 });
    // Her path from that day: Kidney, then the rest in the book's order.
    expect(order(p).filter((s) => s !== CAP)).toEqual([AKI, IE, DKA]);
    // What a change of goal would do, asked on that day: another daily time keeps the short day and what is first;
    // a switch (a new exam date) keeps the short day and drops what was first, so the book's order is back.
    const preview = (body: Json) => app.get(SwitchService).preview(id.meera!, body, on(2));
    expect((await preview({ dailyMinutes: 45 })).today).toMatchObject({ dailyMinutes: 45, session: { topic: { slug: AKI } }, day: { minutes: 15, set: true } });
    expect((await preview({ targetDate: day(200) })).today).toMatchObject({ session: { topic: { slug: IE } }, day: { minutes: 15, set: true } });
    // The doctor beside her read the same and set nothing: yesterday asked her for a topic, and her run is over.
    const plain = await todayOn(2, 'plain');
    expect(plain).toMatchObject({ onPace: false, week: { streak: 0 } });
    expect((await planOn(2, 'plain')).behind).toBeGreaterThan(0);
    // Asking what a shorter daily time would do does not forgive yesterday: it was laid at 30 min.
    expect((await app.get(SwitchService).preview(id.plain!, { dailyMinutes: 15 }, on(2))).today).toMatchObject({ dailyMinutes: 15, onPace: false });
    // A day later, nothing read on the short day: it asked for one topic, and the topic she read ahead on her first
    // day pays for it. The ordinary day after asks for two. Her neighbour, on ordinary days throughout, owes all three.
    expect([(await planOn(3)).behind, (await planOn(4)).behind]).toEqual([0, 2]);
    expect((await planOn(3, 'plain')).behind).toBe(3);
  });

  it('Clear takes the days away and leaves what is first; clearing that row is a write with first: null', async () => {
    const cleared = await call('POST', `${W}/clear`, { version: 5 });
    expect(cleared.json).toMatchObject({ version: 6, settings: { days: [], first: kidney }, previous: { days: [{ minutes: 0 }, { minutes: 15 }], first: kidney } });
    expect(cleared.json.yourWeeks).toMatchObject({ rows: [], first: { label: 'Kidney' }, line: 'Your weeks: Kidney first' });
    expect(await plan()).toMatchObject({ finishBy: day(1), line: expect.stringMatching(/^At 30 min a day you finish all 4 by /) });
    const none = await put([], null, 6);
    expect(none.json).toMatchObject({ version: 7, yourWeeks: null, settings: { days: [], first: null } });
    expect((await plan()).yourWeeks).toBeNull();
    // A Clear with nothing to clear changes nothing.
    expect((await call('POST', `${W}/clear`, { version: 7 })).json).toMatchObject({ version: 7 });
  });

  it('a new daily time and a switch of goal each move the version; a switch drops what was first and the days after the new exam', async () => {
    expect((await put([{ date: day(5), minutes: 0 }, { date: day(40), minutes: 15 }], { kind: 'topic', slug: DKA }, 7)).json).toMatchObject({ version: 8 });
    expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 45, complete: true })).status).toBe(200);
    const kept = await row('meera');
    expect(kept).toMatchObject({ version: 9, daily_history: [{ until: T, minutes: 30 }] });
    // A change shown before the new daily time cannot land after it.
    expect((await put([], null, 8)).json.error.code).toBe('PLAN_CHANGED');
    // The Apply that made version 8, sent again by a device that never heard back: it is what is kept, so it is
    // answered. Its Undo would put back what is kept now, not the settings from before the new daily time.
    const again = await put([{ date: day(5), minutes: 0 }, { date: day(40), minutes: 15 }], { kind: 'topic', slug: DKA }, 8);
    expect(again.json).toMatchObject({ version: 9, previous: { days: [{ from: day(5) }, { from: day(40) }], first: { kind: 'topic', slug: DKA } } });
    expect(await weeks()).toMatchObject({ version: 9, settings: { days: [{ from: day(5) }, { from: day(40) }], first: { kind: 'topic', slug: DKA } }, options: { dailyMinutes: 45 } });
    // The exam moves to a month from now: a switch.
    expect((await call('PUT', '/v1/path/profile', { targetDate: day(30), complete: true })).status).toBe(200);
    const w = await weeks();
    expect(w).toMatchObject({ version: 10, settings: { days: [{ from: day(5), to: day(5), minutes: 0 }], first: null }, options: { exam: day(30), to: day(30) } });
    expect(w.yourWeeks).toMatchObject({ first: null, rows: [{ value: 'Off' }] });
    // What was first was to count from tomorrow: with the switch it never comes into force, and no trace is kept.
    expect((await row('meera'))!.firsts).toEqual([]);
    expect((await put([{ date: day(31), minutes: 0 }], null, 10)).json.error.code).toBe('VALIDATION_FAILED');
  });
});

describe('a subscriber sets longer days; when the plan lapses they are laid at what she can read', () => {
  const grant = () => sql`insert into billing.entitlements (doctor_id, plan, status, period_end, source) values (${id.paid!}, 'yearly', 'active', now() + interval '365 days', 'grant')`;
  const lapse = () => sql`delete from billing.entitlements where doctor_id = ${id.paid!}`;
  const long = () => [{ date: day(1), minutes: 60 }, { date: day(3), minutes: 60 }, { date: day(4), minutes: 45 }];

  it('on a plan every choice is offered, and long days are applied', async () => {
    await grant();
    const w = await weeks('paid');
    expect([(w.options.minutes as Json[]).every((m) => m.allowed), w.options.note]).toEqual([true, null]);
    expect((await put([...long(), { date: day(8), minutes: 45 }], null, 0, 'paid')).json).toMatchObject({ version: 1 });
  });

  it('the plan lapses: the long days stay hers, are not offered again, and Today lays them at her daily time', async () => {
    await lapse();
    const w = await weeks('paid');
    expect((w.settings.days as Json[]).map((r) => `${r.from} ${r.minutes}`)).toEqual([`${day(1)} 60`, `${day(3)} 60`, `${day(4)} 45`, `${day(8)} 45`]);
    expect((w.options.minutes as Json[]).filter((m) => !m.allowed).map((m) => m.minutes)).toEqual([45, 60]);
    // Me says what she set and what it is for now, with the reason once at the card's foot. The Path says only what
    // will happen: every one of these days is an ordinary 30 min day, so it has no sentence and its pace line is plain.
    expect((w.yourWeeks.rows as Json[]).map((r) => `${r.value}, ${r.cut}, ${r.note}`)).toEqual(Array.from({ length: 4 }, (_, n) => `${n < 2 ? 60 : 45} min, true, 30 min for now.`));
    expect([w.yourWeeks.line, w.yourWeeks.note]).toEqual([null, '45 and 60 min need a subscription.']);
    const p = await plan('paid');
    expect(p.yourWeeks).toMatchObject({ line: null, note: w.yourWeeks.note, version: 1 });
    expect(p.line).toMatch(/^At 30 min a day you finish /);
    // She may clear one and keep the others; she may not raise a day.
    expect((await put(long(), null, 1, 'paid')).json).toMatchObject({ version: 2 });
    expect((await put([...long(), { date: day(5), minutes: 45 }], null, 2, 'paid')).json.error.code).toBe('NEEDS_SUBSCRIPTION');
    // The Path's Clear leaves them alone (its sentence does not count them): nothing changes.
    const days = [{ minutes: 60 }, { minutes: 60 }, { minutes: 45 }];
    expect((await call('POST', `${W}/clear`, { version: 2 }, token.paid)).json).toMatchObject({ version: 2, settings: { days }, yourWeeks: { line: null } });
    // With a short day beside them the Path has a sentence again, and its Clear takes that day only.
    const short = await put([...long(), { date: day(6), minutes: 15 }], null, 2, 'paid');
    expect(short.json).toMatchObject({ version: 3, yourWeeks: { line: `Your weeks: 15 min on ${dayWord(day(6))}` } });
    expect((await plan('paid')).yourWeeks.line).toBe(short.json.yourWeeks.line);
    const cleared = { version: 4, settings: { days }, yourWeeks: { line: null, rows: [{ cut: true }, { cut: true }, { cut: true }] } };
    expect((await call('POST', `${W}/clear`, { version: 3 }, token.paid)).json).toMatchObject(cleared);
    // The same Clear sent again (a retry) answers the same and changes nothing.
    expect((await call('POST', `${W}/clear`, { version: 3 }, token.paid)).json).toMatchObject(cleared);
    // Her own Clear on a row in Me is a write without it. Undo puts the long day back, though she could not set it today.
    const without = await put(long().slice(1), null, 4, 'paid');
    expect(without.json).toMatchObject({ version: 5, settings: { days: days.slice(1) } });
    expect((await put(without.json.previous.days, without.json.previous.first, 5, 'paid')).json).toMatchObject({ version: 6, settings: { days } });
    // A day before the next long day nothing is cut yet, and nothing is kept for it.
    expect((await todayOn(2, 'paid')).day).toEqual({ minutes: 30, set: false, resumes: null });
    expect((await row('paid'))!.days).toEqual(long());
    // She never opened the app on the first long day. No screen asked her for 60 min, so it is judged as the
    // ordinary day Today would have shown: two topics behind, not four.
    expect((await planOn(2, 'paid')).behind).toBe(2);
    // Asking on the day what another daily time would do lays it at that limit and keeps nothing.
    expect((await app.get(SwitchService).preview(id.paid!, { dailyMinutes: 45 }, on(3))).today).toMatchObject({ day: { minutes: 45 } });
    expect((await row('paid'))!.days).toEqual(long());
    // On the day: laid at 30, and that is kept as the day's minutes.
    expect((await todayOn(3, 'paid')).day).toEqual({ minutes: 30, set: false, resumes: null });
    expect((await row('paid'))!.days).toEqual([long()[0], { date: day(3), minutes: 30, laid: true }, long()[2]]);
  });

  it('a write for a doctor with no profile (an account being deleted) asks nothing and keeps nothing', async () => {
    const adminId = (await call('GET', '/v1/me', undefined, admin)).json.id as string;
    let asked = false;
    const answer = await app.get<PlanSettings>(PLAN_SETTINGS).update(adminId, (kept) => ((asked = true), { write: { ...kept, version: 1 }, result: 'written' }), new Date());
    expect([answer, asked]).toEqual([null, false]);
    expect(await sql`select 1 from path.plan_settings where doctor_id = ${adminId}`).toHaveLength(0);
  });

  it('a day stays as the morning laid it: she subscribes again at noon, and the next day her plan lapses at noon', async () => {
    await grant();
    // Subscribed again: the lines and the foot are gone at the next read, and the days ahead are as she set them.
    const w = (await weeks('paid')).yourWeeks as Json;
    expect([(w.rows as Json[]).map((r) => `${r.value}, ${r.cut}, ${r.note}`), w.note]).toEqual([['60 min, false, null', '45 min, false, null'], null]);
    expect(w.line).toBe(`Your weeks: 60 min on ${dayWord(day(1))}, 45 min on ${dayWord(day(4))}`);
    expect((await todayOn(3, 'paid')).day).toEqual({ minutes: 30, set: false, resumes: null });
    expect((await todayOn(4, 'paid')).day).toEqual({ minutes: 45, set: true, resumes: null });
    await lapse();
    expect((await todayOn(4, 'paid')).day).toEqual({ minutes: 45, set: true, resumes: null });
  });

  it('settings that do not read are laid as none, logged, and never written over; her goal still saves', async () => {
    await sql`update path.plan_settings set days = '[{"date":"not a date"}]'::jsonb where doctor_id = ${id.paid!}`;
    expect(await weeks('paid')).toMatchObject({ version: 6, settings: { days: [] } });
    expect((await today('paid')).day).toMatchObject({ minutes: 30, set: false });
    expect(await put([{ date: day(9), minutes: 0 }], null, 6, 'paid')).toMatchObject({ status: 500, json: { error: { code: 'INTERNAL' } } });
    expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 45, complete: true }, token.paid)).status).toBe(200);
    expect(await row('paid')).toMatchObject({ version: 6, days: [{ date: 'not a date' }] });
  });
});
