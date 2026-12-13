import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, readingDate, routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dayLabel } from '../src/modules/path/domain/public-preview';
import { PUBLIC_PREVIEW_HOLD_MS, PublicPreviewService } from '../src/modules/path/service/public-preview.service';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91925${run.slice(1)}`;
const doctorPhone = `+91926${run.slice(1)}`;
// An Obstetrics book, so other suites' Medicine and Surgery fixtures in the same database stay out of its map.
const book = `preview-book-${run}`;
const A = '/v1/admin/content';
const CAP = 'community-acquired-pneumonia';
const IE = 'infective-endocarditis';
const AKI = 'acute-kidney-injury';
const DKA = 'diabetic-ketoacidosis';
const P = routes.publicSite.pathPreview.path;
const OB = `${P}/resident/obgyn/1/-/-`;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
/** The rows the path context held before any visitor came. */
let before = { profiles: 0, settings: 0 };
const rows = async () => (await sql`select (select count(*)::int from path.profiles) as profiles, (select count(*)::int from path.plan_settings) as settings`)[0] as typeof before;

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, bearer = '') => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: bearer ? { authorization: `Bearer ${bearer}` } : {} });
  return { status: res.statusCode, json: res.json() as Json, cache: res.headers['cache-control'] };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p });
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION })).json.accessToken as string;
};
const publish = async (name: string) => {
  const d = withoutPictures(pack(name));
  d.topic.book = book;
  d.drafting.draftedAt = new Date().toISOString();
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);
};
const ob = (minutes = '-', residencyYear = '1') => ({ segment: 'resident', specialtyId: 'obgyn', residencyYear, examId: '-', minutes });
/** The preview as it will read once the map held now has gone stale: `ms` from now. */
const later = (ms = PUBLIC_PREVIEW_HOLD_MS + 1_000) => new Date(Date.now() + ms);
const previewAt = (params: ReturnType<typeof ob>, at: Date) => app.get(PublicPreviewService).preview(params, at);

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
  await call('PATCH', '/v1/me', { displayName: 'Preview Admin' }, admin);
  before = await rows();
  await call('PUT', `${A}/books/${book}`, { title: 'Obstetrics fixture book', edition: '1e', shortLabel: 'OB1', specialtyId: 'obgyn' }, admin);
  for (const [n, title, part] of [[126, 'Pneumonia', 'Infectious diseases'], [128, 'Endocarditis', 'Heart'], [310, 'Acute kidney injury', 'Kidney'], [404, 'Diabetes mellitus', null]] as const)
    expect((await call('PUT', `${A}/books/${book}/chapters/${n}`, { title, pages: { from: n * 7, to: n * 8 + 100 }, part }, admin)).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a visitor shapes a plan on the public website: no sign-in, nothing saved', () => {
  it('with nothing published for the subject the plan still stands on the full course, and says so', async () => {
    const r = await call('GET', OB);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.cache).toBe('public, max-age=300');
    const T = readingDate(new Date(), 'Asia/Kolkata');
    expect(r.json.chosen).toEqual({ segment: 'resident', specialtyId: 'obgyn', residencyYear: 1, examId: 'exit-exam', dailyMinutes: 15, targetDate: expect.stringMatching(/^\d{4}-05-15$/) });
    expect(r.json).toMatchObject({
      summary: 'Resident · Obstetrics & Gynaecology · 1st year · 15 min',
      headline: `${r.json.preview.monthsLeft} months`,
      toExam: `to your exit exam, usually May ${r.json.chosen.targetDate.slice(0, 4)}`,
      tonight: null,
      upNext: [],
      live: { count: 0, line: 'Obstetrics & Gynaecology notes are being written. Your plan uses the full course.' },
      preview: { provisional: true },
    });
    expect(r.json.facts.map((f: Json) => f.label)).toEqual(['Once through Obstetrics & Gynaecology', 'First mock']);
    expect(r.json.preview.daysLeft).toBeGreaterThan(365);
    expect(T <= r.json.preview.firstMock).toBe(true);
  });

  it('offers what onboarding offers, and never names a book', async () => {
    const { options } = (await call('GET', OB)).json;
    expect(options.segments.map((s: Json) => s.id)).toEqual(['mbbs', 'pg', 'resident', 'practice']);
    expect(options.segments[2]).toEqual({ id: 'resident', title: 'Resident', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-exam', 'neet-ss'] });
    expect(options.specialties).toEqual([
      { id: 'general-medicine', name: 'General Medicine', short: 'Medicine' },
      { id: 'general-surgery', name: 'General Surgery', short: 'Surgery' },
      { id: 'obgyn', name: 'Obstetrics & Gynaecology', short: 'Obstetrics & Gynaecology' },
    ]);
    expect(options.exams).toContainEqual({ id: 'neet-pg', name: 'NEET PG' });
    expect(options.dailyMinutes).toEqual([15, 30, 45, 60]);
    expect(JSON.stringify((await call('GET', OB)).json)).not.toMatch(/textbook|Williams|Harrison|Bailey/);
  });

  it('holds a subject\'s map for a minute: notes published now are in the plan after that, laid as the planner lays them', async () => {
    for (const name of [CAP, IE, AKI, DKA]) await publish(name);
    expect((await call('GET', OB)).json.live.count).toBe(0);

    const at = later();
    const T = readingDate(at, 'Asia/Kolkata');
    const p = await previewAt(ob(), at);
    expect(p.tonight).toEqual({ title: 'Community-acquired pneumonia', minutes: 14 });
    expect(p.upNext).toEqual([
      { title: 'Infective endocarditis', date: addDays(T, 1), day: dayLabel(T, 1) },
      { title: 'Acute kidney injury', date: addDays(T, 2), day: dayLabel(T, 2) },
      { title: 'Diabetic ketoacidosis', date: addDays(T, 3), day: dayLabel(T, 3) },
    ]);
    expect(p.live).toEqual({ count: 4, line: '4 Obstetrics & Gynaecology notes are live now. Your plan uses the full course.' });
    // The same answer, not a second one, while the map is held.
    expect(await previewAt(ob(), new Date(at.getTime() + 5_000))).toBe(p);

    // 30 minutes: two notes fit tonight. 60: all four.
    const thirty = await previewAt(ob('30'), at);
    expect(thirty.summary).toBe('Resident · Obstetrics & Gynaecology · 1st year · 30 min');
    expect(thirty.upNext.map((t) => [t.title, t.day, t.date])).toEqual([['Infective endocarditis', 'Tonight', T], ['Acute kidney injury', dayLabel(T, 1), addDays(T, 1)], ['Diabetic ketoacidosis', dayLabel(T, 1), addDays(T, 1)]]);
    expect((await previewAt(ob('60'), at)).upNext.map((t) => t.day)).toEqual(['Tonight', 'Tonight', 'Tonight']);
    // A resident in year 2 sits the exam a year sooner: the plan is its own.
    const second = await previewAt(ob('-', '2'), at);
    expect(Number(second.chosen.targetDate.slice(0, 4))).toBe(Number(p.chosen.targetDate.slice(0, 4)) - 1);
    expect(second.summary).toBe('Resident · Obstetrics & Gynaecology · 2nd year · 15 min');
  });

  it('is the plan a doctor gets: the same first topic and the same order as Today and the Path after signing up', async () => {
    const doctor = await signIn(doctorPhone);
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, doctor);
    await call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: 'Asia/Kolkata' }, doctor);
    const today = (await call('GET', '/v1/today', undefined, doctor)).json.today as Json;
    const plan = (await call('GET', '/v1/path/plan', undefined, doctor)).json.plan as Json;
    const p = await previewAt(ob(), later(2 * PUBLIC_PREVIEW_HOLD_MS));
    expect(p.tonight?.title).toBe(today.session.topic.title);
    expect([p.tonight!.title, ...p.upNext.map((t) => t.title)]).toEqual((plan.weeks as Json[]).flatMap((w) => w.notes as Json[]).map((n) => n.title).slice(0, 4));
    expect(p.chosen.targetDate).toBe((await call('GET', '/v1/path/profile', undefined, doctor)).json.profile.targetDate);
  });

  it('"tonight" at 1 am is still yesterday\'s evening, as in the app', async () => {
    const day = addDays(readingDate(new Date(), 'Asia/Kolkata'), 10);
    const oneAm = new Date(`${day}T01:00:00+05:30`);
    const p = await previewAt(ob(), oneAm);
    expect(p.upNext[0]!.date).toBe(day);
    expect((await previewAt(ob(), new Date(`${day}T04:00:00+05:30`))).upNext[0]!.date).toBe(addDays(day, 1));
  });

  it('the first plan is a first-year Medicine resident at 15 minutes; a place not given takes the stage\'s default', async () => {
    const first = await call('GET', P);
    expect(first.status).toBe(200);
    expect(first.cache).toBe('public, max-age=300');
    expect(first.json.chosen).toMatchObject({ segment: 'resident', specialtyId: 'general-medicine', residencyYear: 1, examId: 'exit-exam', dailyMinutes: 15 });
    expect(first.json.summary).toBe('Resident · Medicine · 1st year · 15 min');
    expect((await call('GET', `${P}/resident/-/-/-/-`)).json).toEqual(first.json);
    expect((await call('GET', `${P}/resident/general-medicine/1/exit-exam/15`)).json).toEqual(first.json);
    // A token changes nothing.
    expect((await call('GET', P, undefined, admin)).json).toEqual(first.json);
  });

  it('a student and an aspirant learn on Medicine, and their plan says so; a rolling exam has no usual month', async () => {
    const mbbs = (await call('GET', `${P}/mbbs/-/-/-/30`)).json;
    expect(mbbs.chosen).toMatchObject({ segment: 'mbbs', specialtyId: null, residencyYear: null, examId: 'mbbs-prof', dailyMinutes: 30 });
    expect(mbbs.summary).toBe('MBBS student · Medicine · 30 min');
    expect(mbbs.toExam).toMatch(/^to your MBBS university exam, usually (Jun|Dec) \d{4}$/);
    expect(mbbs.facts[0].label).toMatch(/ through Medicine$/);
    expect(mbbs.live.line).toMatch(/Medicine note/);
    const step1 = (await call('GET', `${P}/pg/-/-/usmle-step1/45`)).json;
    expect(step1.summary).toBe('PG aspirant · Medicine · 45 min');
    expect(step1.toExam).toMatch(/^to USMLE Step 1, if you sit it in [A-Z][a-z]{2} \d{4}$/);
    expect(step1.headline).toBe(`${step1.preview.monthsLeft} months`);
    expect([8, 9]).toContain(step1.preview.monthsLeft);
    const practice = (await call('GET', `${P}/practice/general-surgery/-/-/-`)).json;
    expect(practice.summary).toBe('Clinical practice · Surgery · 15 min');
  });

  it('refuses a choice onboarding would refuse, in its words, and a refusal is never cached', async () => {
    for (const [path, message] of [
      ['intern/-/-/-/-', 'Unknown stage "intern".'],
      ['mbbs/obgyn/-/-/-', "A specialty doesn't apply to MBBS student."],
      ['pg/-/1/-/-', 'A year of residency applies only to residents, not to PG aspirant.'],
      ['resident/-/4/-/-', 'A year of residency is 1, 2 or 3.'],
      ['resident/cardiology/-/-/-', 'Unknown specialty "cardiology".'],
      ['resident/-/-/neet-pg/-', 'NEET PG is not an exam for Resident.'],
      ['resident/-/-/-/20', 'The daily time is one of 15, 30, 45, 60 minutes.'],
    ] as const) {
      const r = await call('GET', `${P}/${path}`);
      expect([path, r.status, r.json.error?.code, r.json.error?.message, r.cache]).toEqual([path, 400, 'VALIDATION_FAILED', message, 'no-store']);
    }
    // A place that is no id at all is no route; nor is a place too few, or another method.
    expect((await call('GET', `${P}/resident/OBGYN/-/-/-`)).status).toBe(404);
    expect((await call('GET', `${P}/resident/-/-/-`)).status).toBe(404);
    expect((await call('POST', P, {})).status).toBe(404);
  });

  it('writes nothing: no profile, no plan settings, for anyone but the doctor who signed up', async () => {
    expect(await rows()).toEqual({ profiles: before.profiles + 1, settings: before.settings });
  });
});
