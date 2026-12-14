import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, readingDate, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dayWord, runWord } from '../src/modules/path/domain/weeks-view';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91931${run.slice(1)}`;
const phones = { meera: `+91932${run.slice(1)}`, paid: `+91933${run.slice(1)}`, fresh: `+91934${run.slice(1)}` };
// An Obstetrics book, so other suites' Medicine and Surgery fixtures in the same database stay out of its map.
const book = `preview-book-${run}`;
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
const preview = (body: Json, who = 'meera') => call('POST', `${W}/preview`, body, token[who]);
const seen = async (body: Json, who = 'meera') => {
  const r = await preview(body, who);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json.preview as Json;
};
const weeks = async (who = 'meera') => (await call('GET', W, undefined, token[who])).json.weeks as Json;
const plan = async (who = 'meera') => (await call('GET', '/v1/path/plan', undefined, token[who])).json.plan as Json;
const row = async (who: string) => (await sql`select version from path.plan_settings where doctor_id = ${id[who]!}`)[0] as Json | undefined;
const notes = (p: Json) => (p.weeks as Json[]).flatMap((w) => w.notes as Json[]);
const OFF_TOMORROW = () => ({ settings: { days: [{ date: day(1), minutes: 0 }], first: null } });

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
  await call('PATCH', '/v1/me', { displayName: 'Preview Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Obstetrics fixture book', edition: '1e', shortLabel: 'OB1', specialtyId: 'obgyn' }, admin);
  for (const [n, title, part] of [[126, 'Pneumonia', 'Infectious diseases'], [128, 'Endocarditis', 'Heart'], [310, 'Acute kidney injury', 'Kidney'], [405, 'Diabetes mellitus', null]] as const)
    expect((await call('PUT', `${A}/books/${book}/chapters/${n}`, { title, pages: { from: n * 7, to: n * 8 + 100 }, part }, admin)).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a resident sees what a change to her weeks would do, then applies it', () => {
  it('needs a signed-in doctor with a finished setup', async () => {
    expect((await call('POST', `${W}/preview`, OFF_TOMORROW(), '')).status).toBe(401);
    expect(await preview(OFF_TOMORROW())).toMatchObject({ status: 400, json: { error: { code: 'VALIDATION_FAILED' } } });
  });

  it('tomorrow off: tomorrow’s two topics move a day, the finish with them, and nothing is written', async () => {
    for (const who of ['meera', 'paid']) {
      await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, token[who]);
      expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, token[who])).status).toBe(200);
    }
    for (const name of [CAP, IE, AKI, DKA]) await publish(name);
    // Four 14-minute notes at 30 minutes a day: two today, two tomorrow.
    const p = await seen(OFF_TOMORROW());
    expect(p).toMatchObject({
      version: 0,
      changed: true,
      reason: null,
      skipped: [],
      settings: { days: [{ from: day(1), to: day(1), minutes: 0 }], first: null },
      days: { count: 1, label: dayWord(day(1)) },
      line: 'You don’t read on that day. The rest move a day, and you still finish before your first mock.',
      needsSubscription: null,
      alternative: null,
      variants: null,
    });
    expect(p.effect).toMatchObject({ finishBefore: day(1), finishAfter: day(2), fits: 'beforeMock' });
    expect(p.effect.tiles).toEqual([
      { label: 'Path done', was: dayWord(day(1)), value: dayWord(day(2)), note: null },
      { label: 'First mock', was: null, value: dayWord(p.effect.firstMock), note: 'Unchanged' },
    ]);
    expect(p.moves).toEqual([AKI, DKA].map((slug) => expect.objectContaining({ slug, from: day(1), to: day(2), was: dayWord(day(1)), now: dayWord(day(2)) })));
    expect(p.movesSummary).toEqual({ count: 2, minShiftDays: 1, maxShiftDays: 1, line: '2 topics move a day', rest: null, more: null });
    expect(p.afterWeeks[0]).toMatchObject({ week: 1, set: `off on ${dayWord(day(1))}` });
    // A preview keeps nothing: no row, the same version, the same plan.
    expect(await row('meera')).toBeUndefined();
    expect(await weeks()).toMatchObject({ version: 0, settings: { days: [], first: null }, yourWeeks: null });
    expect((await plan()).finishBy).toBe(day(1));
  });

  it('Apply sends what the preview gave, and the Path is then what the preview said', async () => {
    const p = await seen(OFF_TOMORROW());
    const applied = await call('PUT', W, { settings: p.settings, version: p.version });
    expect(applied.status, JSON.stringify(applied.json)).toBe(200);
    const path = await plan();
    expect(path.finishBy).toBe(p.effect.finishAfter);
    const on = new Map(notes(path).map((n) => [n.slug as string, n.on as string | null]));
    for (const m of p.moves as Json[]) expect(on.get(m.slug)).toBe(m.to);
    // What stayed on today is still today's, and each week reads as the preview drew it.
    expect([on.get(CAP), on.get(IE)]).toEqual([T, T]);
    for (const w of p.afterWeeks as Json[]) expect(path.weeks.find((x: Json) => x.week === w.week)).toMatchObject({ total: w.total, set: w.set });
    // The same proposal now changes nothing, and says so.
    expect(await seen(OFF_TOMORROW())).toMatchObject({ version: 1, changed: false, reason: 'same', line: 'Your weeks are like that already. Your plan stays as it is.', moves: [], afterWeeks: [] });
  });

  it('question 2 answers every choice at once; free reading draws the long ones off and is never a refusal', async () => {
    const body = { settings: { days: [{ date: day(1), minutes: 0 }], first: null }, step: 'minutes', days: [{ date: day(3) }] };
    const p = await seen(body);
    // Free reading is 15 min a day and her daily time is 30: she may set a day off, shorter, or to 30.
    expect((p.variants as Json[]).map((v) => `${v.minutes}${v.allowed ? '' : ' off'}`)).toEqual(['0', '15', '30', '45 off', '60 off']);
    // She has a day off set, so "stays at 30 min a day" would not be true of her plan.
    expect(p.variants[3]).toMatchObject({ changed: false, effect: null, line: '45 min on that day needs a subscription. Your plan stays as it is.' });
    // Her day off stays in every choice's settings: a choice changes only the days asked about.
    expect(p.variants[1].settings.days).toEqual([{ from: day(1), to: day(1), minutes: 0 }, { from: day(3), to: day(3), minutes: 15 }]);
    const asked = await preview({ settings: { days: [{ date: day(1), minutes: 0 }, { date: day(3), minutes: 45 }], first: null } });
    expect(asked).toMatchObject({ status: 200, json: { preview: { changed: false, reason: 'needsSubscription', needsSubscription: { minutes: 45 } } } });
    // A subscriber may choose any of them.
    await sql`insert into billing.entitlements (doctor_id, plan, status, period_end, source) values (${id.paid!}, 'yearly', 'active', now() + interval '365 days', 'grant')`;
    const hers = await seen({ ...body, settings: { days: [], first: null }, days: [{ date: day(1) }] }, 'paid');
    expect((hers.variants as Json[]).every((v) => v.allowed)).toBe(true);
    // Tomorrow already holds her last two topics: a longer day moves nothing, and a day off moves both.
    expect(hers.variants[4]).toMatchObject({ minutes: 60, allowed: true, changed: true, effect: { finishAfter: day(1) } });
    expect(hers.variants[4].line).toMatch(/^2 topics on that day\. You’d finish all 4 by \w{3} \d+ \w{3}, .+ before your first mock\.$/);
    expect(hers.variants[0]).toMatchObject({ minutes: 0, changed: true, effect: { finishAfter: day(2) } });
    expect(hers.variants[0].line).toMatch(/^No reading on that day\. You’d finish all 4 by /);
  });

  it('after a subscription ends, both plans are laid at what free reading allows: the finish is the Path’s own', async () => {
    // 15 min a day: one topic a day, the last on the third day from now.
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, token.fresh);
    expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: 'Asia/Kolkata' }, token.fresh)).status).toBe(200);
    await sql`insert into billing.entitlements (doctor_id, plan, status, period_end, source) values (${id.fresh!}, 'yearly', 'active', now() + interval '365 days', 'grant')`;
    // As a subscriber she sets tomorrow to 30 min: two topics tomorrow, done a day sooner.
    expect((await call('PUT', W, { settings: { days: [{ date: day(1), minutes: 30 }], first: null }, version: 0 }, token.fresh)).status).toBe(200);
    expect((await plan('fresh')).finishBy).toBe(day(2));
    await sql`delete from billing.entitlements where doctor_id = ${id.fresh!}`;
    // The long day is cut to 15 min while free reading holds, so the path ends on the third day again...
    expect((await plan('fresh')).finishBy).toBe(day(3));
    // ...and the preview starts from that plan: the long day may stay in the proposal, and a day off moves the last topic.
    const p = await seen({ settings: { days: [{ date: day(1), minutes: 30 }, { date: day(3), minutes: 0 }], first: null } }, 'fresh');
    expect(p).toMatchObject({ changed: true, needsSubscription: null, effect: { finishBefore: day(3), finishAfter: day(4) } });
    expect(p.movesSummary).toMatchObject({ count: 1, line: '1 topic moves a day' });
  });

  it('days off after the path ends are already free, and Apply keeps them (D-75)', async () => {
    const settings = { days: [{ date: day(1), minutes: 0 }, { from: day(10), to: day(11), minutes: 0 }], first: null };
    const p = await seen({ settings });
    expect(p).toMatchObject({ version: 1, changed: true, reason: null, moves: [], movesSummary: null, alternative: null, effect: { finishBefore: day(2), finishAfter: day(2) } });
    expect(p.line).toBe(`You finish all 4 by ${dayWord(day(2))}, so ${runWord({ from: day(10), to: day(11) })} are already free. Apply keeps them off if your path runs longer.`);
    // Her kept day off stays in the proposal, so what Apply sends is the whole of it.
    expect(p.settings.days).toEqual([{ from: day(1), to: day(1), minutes: 0 }, { from: day(10), to: day(11), minutes: 0 }]);
    const applied = await call('PUT', W, { settings: p.settings, version: p.version });
    expect(applied.status, JSON.stringify(applied.json)).toBe(200);
    // They are kept: in her weeks, with the path ending where it did. Asked again, there is nothing to apply.
    const kept = await weeks();
    expect(kept).toMatchObject({ version: 2, settings: { days: p.settings.days } });
    expect(kept.yourWeeks.rows).toContainEqual(expect.objectContaining({ from: day(10), to: day(11), minutes: 0, value: 'Off' }));
    expect((await plan()).finishBy).toBe(day(2));
    expect(await seen({ settings })).toMatchObject({ version: 2, changed: false, reason: 'same' });
    // Taking them back off the plan is a change to apply as well.
    const back = await seen(OFF_TOMORROW());
    expect(back).toMatchObject({ changed: true, reason: null, moves: [] });
    expect((await call('PUT', W, { settings: back.settings, version: back.version })).status).toBe(200);
  });

  it('refuses what a write refuses, by the same codes', async () => {
    const off = { date: day(1), minutes: 0 };
    expect((await preview({ settings: { days: [off, { from: day(1), to: day(2), minutes: 15 }], first: null } })).json.error.code).toBe('VALIDATION_FAILED');
    expect((await preview({ settings: { days: [{ date: day(93), minutes: 0 }], first: null } })).json.error.code).toBe('VALIDATION_FAILED');
    expect((await preview({ settings: { days: [off], first: null }, step: 'apply' })).status).toBe(400);
    expect((await preview({ settings: { days: [off], first: null }, version: 1 })).status).toBe(400);
    expect(await preview({ settings: { days: [off], first: { kind: 'part', title: 'Cardiology' } } })).toMatchObject({ status: 409, json: { error: { code: 'WEEKS_STALE' } } });
    // What is first, previewed: Kidney comes up from the day after her day off, and it is said.
    const first = await seen({ settings: { days: [off], first: { kind: 'part', title: 'Kidney' } }, step: 'first' });
    expect(first.line).toBe(`You’d read Kidney first, from ${dayWord(day(1))}.`);
    expect((await weeks()).version).toBe(3);
  });
});
