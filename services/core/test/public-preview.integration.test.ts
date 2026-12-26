import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, readingDate, routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { dayLabel } from '../src/modules/path/domain/public-preview';
import { PathPlanService } from '../src/modules/path/service/path-plan.service';
import { PlanSources } from '../src/modules/path/service/plan-sources.service';
import { ProfileService } from '../src/modules/path/service/profile.service';
import { PUBLIC_PREVIEW_HOLD_MS, PublicPreviewService } from '../src/modules/path/service/public-preview.service';
import { TodayService } from '../src/modules/path/service/today.service';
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
const FUO = 'fever-of-unknown-origin';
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
const publish = async (name: string, chapter?: number) => {
  const d = withoutPictures(pack(name));
  d.topic.book = book;
  if (chapter) d.topic.chapter = chapter;
  d.drafting.draftedAt = new Date().toISOString();
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);
};
const ob = (minutes = '-', residencyYear = '1') => ({ segment: 'resident', specialtyId: 'obgyn', residencyYear, examId: '-', minutes });
const at5 = (segment: string, specialtyId = '-', residencyYear = '-', examId = '-', minutes = '-') => ({ segment, specialtyId, residencyYear, examId, minutes });
/**
 * The story's own clock, so nothing here depends on how fast the suite runs: it starts well ahead of the real time
 * (past any map the routes held on the way) and only moves on. `soon`: a moment inside the minute a map is held;
 * `stale`: the first moment after it.
 */
let clock = Date.now() + 10 * PUBLIC_PREVIEW_HOLD_MS;
const soon = (ms = 5_000) => new Date((clock += ms));
const stale = () => new Date((clock += PUBLIC_PREVIEW_HOLD_MS + 1_000));
const previewAt = (params: ReturnType<typeof at5>, at: Date) => app.get(PublicPreviewService).preview(params, at);
/** Each exam of the catalogue as the card's line says it. A new exam fails here until its words are decided. */
const SAID: Record<string, string> = {
  'mbbs-prof': 'to your MBBS university exam, usually',
  'neet-pg': 'to NEET PG, usually',
  'ini-cet': 'to INI-CET, usually',
  'neet-ss': 'to NEET SS, usually',
  'exit-exam': 'to your exit exam, usually',
  'usmle-step1': 'to USMLE Step 1, if you sit it in',
  'usmle-step2ck': 'to USMLE Step 2 CK, if you sit it in',
  'usmle-step3': 'to USMLE Step 3, if you sit it in',
  plab1: 'to PLAB 1, usually',
  plab2: 'to PLAB 2, if you sit it in',
  'amc-mcq': 'to AMC MCQ, if you sit it in',
  'amc-clinical': 'to AMC clinical, if you sit it in',
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where slug in (${CAP}, ${IE}, ${AKI}, ${DKA}, ${FUO})
       or chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ STAGES_OPEN: ['mbbs', 'pg', 'resident', 'practice'], DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  await call('PATCH', '/v1/me', { displayName: 'Preview Admin' }, admin);
  before = await rows();
  await call('PUT', `${A}/books/${book}`, { title: 'Obstetrics fixture book', edition: '1e', shortLabel: 'OB1', specialtyId: 'obgyn' }, admin);
  for (const [n, title, part] of [[126, 'Pneumonia', 'Infectious diseases'], [128, 'Endocarditis', 'Heart'], [310, 'Acute kidney injury', 'Kidney'], [405, 'Diabetes mellitus', null]] as const)
    expect((await call('PUT', `${A}/books/${book}/chapters/${n}`, { title, pages: { from: n * 7, to: n * 8 + 100 }, part }, admin)).status).toBe(200);
  // A last chapter for the taster, whose pages are the pack's own.
  expect((await call('PUT', `${A}/books/${book}/chapters/900`, { title: 'Fever', pages: { from: 100, to: 200 }, part: null }, admin)).status).toBe(200);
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
    expect(r.json.chosen).toEqual({ segment: 'resident', specialtyId: 'obgyn', residencyYear: 1, examId: 'exit-exam', dailyMinutes: 15, targetDate: expect.stringMatching(/^\d{4}-05-15$/) });
    expect(r.json).toMatchObject({
      summary: 'Resident · Obstetrics & Gynaecology · 1st year · 15 min',
      headline: `${r.json.preview.monthsLeft} months`,
      toExam: `to your exit exam, usually May ${r.json.chosen.targetDate.slice(0, 4)}`,
      tonight: null,
      upNext: [],
      live: { count: 0, line: 'Obstetrics & Gynaecology notes are being written. Your plan uses the full course.' },
      finish: null,
      finishes: [],
      preview: { provisional: true },
    });
    expect(r.json.facts.map((f: Json) => f.label)).toEqual(['Once through Obstetrics & Gynaecology', 'First mock']);
    expect(r.json.preview.daysLeft).toBeGreaterThan(365);
  });

  it('offers what onboarding offers, and never names a book', async () => {
    const { options } = (await call('GET', OB)).json;
    expect(options.segments.map((s: Json) => s.id)).toEqual(['mbbs', 'pg', 'resident', 'practice']);
    expect(options.segments[2]).toEqual({ id: 'resident', title: 'Resident', subtitle: 'Learn your specialty, exit exam, NEET SS', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-exam', 'neet-ss'] });
    expect(options.specialties).toEqual([
      { id: 'general-medicine', name: 'General Medicine', short: 'Medicine', degree: 'MD', group: 'medical', names: ['Internal medicine', 'Gen Med'], notes: expect.any(Number) },
      { id: 'general-surgery', name: 'General Surgery', short: 'Surgery', degree: 'MS', group: 'surgical', names: ['Gen Surg'], notes: expect.any(Number) },
      { id: 'obgyn', name: 'Obstetrics & Gynaecology', short: 'Obstetrics & Gynaecology', degree: 'MS', group: 'surgical', names: ['OBG', 'OBGYN', 'Gynecology', 'Gynae'], notes: 0 },
      { id: 'radiation-oncology', name: 'Radiation Oncology', short: 'Radiation Oncology', degree: 'MD', group: 'medical', names: ['Radiotherapy', 'RT', 'Cancer'], notes: expect.any(Number) },
      { id: 'anaesthesiology', name: 'Anaesthesiology', short: 'Anaesthesiology', degree: 'MD', group: 'medical', names: ['Anaesthesia', 'Anesthesiology', 'Anesthesia', 'Anaes'], notes: expect.any(Number) },
      { id: 'paediatrics', name: 'Paediatrics', short: 'Paediatrics', degree: 'MD', group: 'medical', names: ['Pediatrics', 'Paeds', 'Peds', 'Child health'], notes: expect.any(Number) },
      { id: 'orthopaedics', name: 'Orthopaedics', short: 'Orthopaedics', degree: 'MS', group: 'surgical', names: ['Ortho', 'Orthopedics', 'Trauma and orthopaedics'], notes: expect.any(Number) },
    ]);
    expect(options.exams).toContainEqual(expect.objectContaining({ id: 'neet-pg', name: 'NEET PG', announcedDate: null }));
    expect(options.exams.find((e: Json) => e.id === 'exit-exam')).toMatchObject({ calendar: { kind: 'months', months: [5] }, when: 'usually held in May' });
    expect(options.exams.find((e: Json) => e.id === 'neet-ss')).toMatchObject({ when: 'usually held in December' });
    expect(options.dailyMinutes).toEqual([15, 30, 45, 60]);
    expect(JSON.stringify((await call('GET', OB)).json)).not.toMatch(/textbook|Williams|Harrison|Bailey|Perez|Morgan|Nelson|Apley/);
  });

  it('a date she set stands in for the usual one; a date onboarding refuses is refused; such a plan is never held', async () => {
    const r = await call('GET', `${OB}?date=2027-03-15`);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.chosen.targetDate).toBe('2027-03-15');
    expect(r.json.toExam).toBe('to your exit exam, Mar 2027 (you changed it)');
    const usual = (await call('GET', OB)).json;
    expect(usual.chosen.targetDate).not.toBe('2027-03-15');
    // The usual date sent back as hers is still the usual plan, in the usual words.
    const same = (await call('GET', `${OB}?date=${usual.chosen.targetDate}`)).json;
    expect(same.toExam).toBe(usual.toExam);
    for (const bad of ['2020-01-15', '2040-01-15']) expect((await call('GET', `${OB}?date=${bad}`)).status).toBe(400);
    const malformed = await call('GET', `${OB}?date=March`);
    expect(malformed.status).toBe(400);
    expect(malformed.json.error?.code).toBe('VALIDATION_FAILED');
  });

  it('every exam every stage offers reads as a doctor would say it', async () => {
    const { options } = (await call('GET', P)).json;
    expect((options.exams as Json[]).map((e) => e.id).sort()).toEqual(Object.keys(SAID).sort());
    for (const stage of options.segments as Json[])
      for (const examId of stage.examIds as string[]) {
        const r = await call('GET', `${P}/${stage.id}/-/-/${examId}/-`);
        expect([stage.id, examId, r.status]).toEqual([stage.id, examId, 200]);
        expect(r.json.chosen).toMatchObject({ segment: stage.id, examId });
        expect(r.json.toExam).toMatch(new RegExp(`^${SAID[examId]} [A-Z][a-z]{2} \\d{4}$`));
        expect(r.json.toExam.endsWith(` ${r.json.chosen.targetDate.slice(0, 4)}`)).toBe(true);
      }
  });

  it('holds a subject\'s map for a minute: notes published now are in the plan after that, laid as the planner lays them', async () => {
    const empty = await previewAt(ob(), soon());
    expect(empty.live.count).toBe(0);
    for (const name of [CAP, IE, AKI, DKA]) await publish(name);
    // Inside the minute: the map held, and the very answer made over it.
    expect(await previewAt(ob(), soon())).toBe(empty);

    const at = stale();
    const T = readingDate(at, 'Asia/Kolkata');
    const p = await previewAt(ob(), at);
    expect(p.tonight).toEqual({ title: 'Community-acquired pneumonia', minutes: 14 });
    expect(p.upNext).toEqual([
      { title: 'Infective endocarditis', date: addDays(T, 1), day: dayLabel(T, 1) },
      { title: 'Acute kidney injury', date: addDays(T, 2), day: dayLabel(T, 2) },
      { title: 'Diabetic ketoacidosis', date: addDays(T, 3), day: dayLabel(T, 3) },
    ]);
    expect(p.live).toEqual({ count: 4, line: '4 Obstetrics & Gynaecology notes are live now. Your plan uses the full course.' });

    // 30 minutes: two notes fit tonight. 60: all four.
    const thirty = await previewAt(ob('30'), at);
    expect(thirty.summary).toBe('Resident · Obstetrics & Gynaecology · 1st year · 30 min');
    expect(thirty.upNext.map((t) => [t.title, t.day, t.date])).toEqual([['Infective endocarditis', 'Tonight', T], ['Acute kidney injury', dayLabel(T, 1), addDays(T, 1)], ['Diabetic ketoacidosis', dayLabel(T, 1), addDays(T, 1)]]);
    expect((await previewAt(ob('60'), at)).upNext.map((t) => t.day)).toEqual(['Tonight', 'Tonight', 'Tonight']);
  });

  it('each choice has its own plan over the held map: another year, another exam', async () => {
    const at = soon();
    const first = await previewAt(ob(), at);
    // A resident in year 2 sits the exit exam a year sooner.
    const second = await previewAt(ob('-', '2'), at);
    expect(Number(second.chosen.targetDate.slice(0, 4))).toBe(Number(first.chosen.targetDate.slice(0, 4)) - 1);
    expect(second.summary).toBe('Resident · Obstetrics & Gynaecology · 2nd year · 15 min');
    const ss = await previewAt(at5('resident', 'obgyn', '1', 'neet-ss'), at);
    expect(ss.chosen.examId).toBe('neet-ss');
    expect(ss.toExam).toMatch(/^to NEET SS, usually Dec \d{4}$/);
    expect(ss.chosen.targetDate).not.toBe(first.chosen.targetDate);
    expect((await previewAt(ob(), at)).toExam).toMatch(/^to your exit exam, usually May/);
  });

  it('is the plan a doctor gets: the same exam date, first topic and order as a doctor who signs up at that moment', async () => {
    const doctor = await signIn(doctorPhone);
    const id = (await call('GET', '/v1/me', undefined, doctor)).json.id as string;
    const at = soon();
    await app.get(ProfileService).update(id, { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, at);
    const saved = (await app.get(ProfileService).update(id, { dailyMinutes: 15, complete: true, timezone: 'Asia/Kolkata' }, at)).profile!;
    const today = (await app.get(TodayService).today(id, at)).today as Json;
    const plan = (await app.get(PathPlanService).plan(id, at)).plan as Json;
    const p = await previewAt(ob(), at);
    expect(p.chosen.targetDate).toBe(saved.targetDate);
    expect(p.preview).toEqual(saved.preview);
    expect(p.tonight?.title).toBe(today.session.topic.title);
    expect([p.tonight!.title, ...p.upNext.map((t) => t.title)]).toEqual((plan.weeks as Json[]).flatMap((w) => w.notes as Json[]).map((n) => n.title).slice(0, 4));
    // One finish date everywhere (ADR-0034): the plan she saw before sign-up ends on the day her Path ends.
    expect(p.finish?.by).toBe(plan.finishBy);
    expect(p.finishes.map((f) => f.minutes)).toEqual([15, 30, 45, 60]);
    expect(p.finishes[0]).toEqual({ minutes: 15, by: plan.finishBy, after: false });
    expect(p.finish?.line).toMatch(new RegExp(`^At 15 min a day you finish (all \\d+ notes|your one note) by [A-Z][a-z]{2} \\d{1,2} [A-Z][a-z]{2} \\d{4}, `));
    expect(p.finish?.after).toBe(false);
  });

  it('the taster leads every plan it is in, wherever its chapter stands in the book', async () => {
    await publish(FUO, 900);
    const p = await previewAt(ob(), stale());
    expect(p.tonight).toEqual({ title: 'Fever of unknown origin', minutes: 12 });
    expect(p.upNext.map((t) => t.title)).toEqual(['Community-acquired pneumonia', 'Infective endocarditis', 'Acute kidney injury']);
    expect(p.live.count).toBe(5);
  });

  it('a read of the map that fails is an error for that visitor and is not held: the next visitor reads again', async () => {
    const read = vi.spyOn(app.get(PlanSources), 'topics').mockRejectedValueOnce(new Error('the database is away'));
    const at = stale();
    await expect(previewAt(ob(), at)).rejects.toThrow('the database is away');
    expect((await previewAt(ob(), new Date(at.getTime() + 1_000))).live.count).toBe(5);
    expect(read).toHaveBeenCalledTimes(2);
    read.mockRestore();
  });

  it('two days, as in the app: "tonight" turns at 4 am, the exam\'s usual date at midnight', async () => {
    // Ten seconds either side of 4 am, inside one held map: the plan made before is not the plan shown after.
    const day = addDays(readingDate(new Date(clock), 'Asia/Kolkata'), 10);
    const before = await previewAt(ob(), new Date(`${day}T03:59:50+05:30`));
    const after = await previewAt(ob(), new Date(`${day}T04:00:10+05:30`));
    expect(before.upNext[0]!.date).toBe(day);
    expect(after.upNext[0]!.date).toBe(addDays(day, 1));

    // 1 am on 16 Apr: 15 May is 29 days off, so a first-year's exit exam is the May two years on, as a save then gives.
    const apr = await previewAt(ob(), new Date('2027-04-16T01:00:00+05:30'));
    expect(apr.chosen.targetDate).toBe('2029-05-15');
    expect(apr.toExam).toBe('to your exit exam, usually May 2029');
    expect(apr.upNext[0]!.date).toBe('2027-04-16'); // the evening of the 15th still, so "tomorrow" is the 16th
    // 1 am on 1 Jan: a rolling exam nine months on is October, not September.
    const jan = await previewAt(at5('pg', '-', '-', 'usmle-step1', '45'), new Date('2027-01-01T01:00:00+05:30'));
    expect(jan.chosen.targetDate).toBe('2027-10-15');
    expect(jan.toExam).toBe('to USMLE Step 1, if you sit it in Oct 2027');
    clock = new Date('2027-04-16T01:00:00+05:30').getTime();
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

  it('a student and an aspirant learn on Medicine, and their plan says so', async () => {
    const mbbs = (await call('GET', `${P}/mbbs/-/-/-/30`)).json;
    expect(mbbs.chosen).toMatchObject({ segment: 'mbbs', specialtyId: null, residencyYear: null, examId: 'mbbs-prof', dailyMinutes: 30 });
    expect(mbbs.summary).toBe('MBBS student · Medicine · 30 min');
    expect(mbbs.facts[0].label).toMatch(/ through Medicine$/);
    expect(mbbs.live.line).toMatch(/Medicine note/);
    const step1 = (await call('GET', `${P}/pg/-/-/usmle-step1/45`)).json;
    expect(step1.summary).toBe('PG aspirant · Medicine · 45 min');
    expect(step1.headline).toBe(`${step1.preview.monthsLeft} months`);
    expect([8, 9]).toContain(step1.preview.monthsLeft);
    expect((await call('GET', `${P}/practice/general-surgery/-/-/-`)).json.summary).toBe('Clinical practice · Surgery · 15 min');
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
