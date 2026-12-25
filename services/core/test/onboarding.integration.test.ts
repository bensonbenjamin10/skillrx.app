import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { indiaToday, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const phone = `+9197${String(Date.now()).slice(-8)}`;
let app: NestFastifyApplication;
let sql: postgres.Sql;
let access = '';
let doctorId = '';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, token = access) => {
  const res = await app.getHttpAdapter().getInstance().inject({
    method,
    url: path,
    payload: body as object | undefined,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: res.statusCode, json: res.json() as Json };
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url });
  await call('POST', '/v1/auth/start', { phone }, '');
  const s = await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '');
  access = s.json.accessToken;
  doctorId = s.json.doctor.id;
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a new doctor sets up their path: name, stage, goal, daily time, start', () => {
  it('every onboarding route needs a signed-in doctor', async () => {
    for (const [m, p] of [['GET', '/v1/onboarding/options'], ['GET', '/v1/path/profile'], ['PUT', '/v1/path/profile'], ['PATCH', '/v1/me']] as const)
      expect((await call(m, p, m === 'GET' ? undefined : {}, '')).status).toBe(401);
  });

  it('serves the catalogue: four stages, the pilot specialties, exams on their usual calendar', async () => {
    const r = await call('GET', '/v1/onboarding/options');
    expect(r.status).toBe(200);
    expect(r.json.segments.map((s: Json) => s.id)).toEqual(['mbbs', 'pg', 'resident', 'practice']);
    expect(r.json.specialties.map((s: Json) => s.id)).toEqual(['general-medicine', 'general-surgery', 'obgyn', 'radiation-oncology', 'anaesthesiology', 'paediatrics', 'orthopaedics']);
    expect(r.json.exams.every((e: Json) => e.status === 'usual' && e.announcedDate === null)).toBe(true);
    expect(r.json.exams.find((e: Json) => e.id === 'neet-ss').segments).toEqual(['resident', 'practice']);
    expect(r.json.dailyMinutes).toEqual([15, 30, 45, 60]);
  });

  it('has no profile before the first save', async () => {
    expect((await call('GET', '/v1/path/profile')).json).toEqual({ profile: null });
  });

  it('saves the name Rx will use, trimmed, and refuses an empty one', async () => {
    expect((await call('PATCH', '/v1/me', { displayName: '   ' })).json.error.code).toBe('VALIDATION_FAILED');
    const r = await call('PATCH', '/v1/me', { displayName: '  Dr Priya ' });
    expect(r.status).toBe(200);
    expect(r.json.displayName).toBe('Dr Priya');
    expect((await call('GET', '/v1/me')).json.displayName).toBe('Dr Priya');
  });

  it('refuses goal answers before a stage, and a resident without a year', async () => {
    expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 30 })).json.error.code).toBe('VALIDATION_FAILED');
    const r = await call('PUT', '/v1/path/profile', { segment: 'resident' });
    expect(r.json.error).toMatchObject({ code: 'VALIDATION_FAILED', message: 'Choose your year of residency.' });
    expect((await sql`select 1 from path.profiles where doctor_id = ${doctorId}`).length).toBe(0);
  });

  it('a first-year resident gets Medicine, the exit exam on its usual date, 30 minutes and a preview', async () => {
    const r = await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1 });
    expect(r.status).toBe(200);
    const p = r.json.profile;
    expect(p).toMatchObject({ segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine', examId: 'exit-exam', targetDateSetBy: 'calendar', dailyMinutes: 30, textbook: "Harrison's 21e", step: 'goal', completedAt: null });
    expect(p.targetDate).toMatch(/^\d{4}-05-15$/);
    expect(p.preview).toMatchObject({ provisional: true });
    expect(p.preview.roundsByMinutes).toHaveLength(4);
    const [row] = await sql`select segment, residency_year, exam_id, target_date_set_by from path.profiles where doctor_id = ${doctorId}`;
    expect(row).toMatchObject({ segment: 'resident', residency_year: 1, exam_id: 'exit-exam', target_date_set_by: 'calendar' });
  });

  it('refuses an exam not for the stage, an unknown field, and a past date, and keeps the saved answers', async () => {
    expect((await call('PUT', '/v1/path/profile', { examId: 'neet-pg' })).json.error.message).toBe('NEET PG is not an exam for Resident.');
    expect((await call('PUT', '/v1/path/profile', { favouriteColour: 'teal' })).json.error.code).toBe('VALIDATION_FAILED');
    expect((await call('PUT', '/v1/path/profile', { targetDate: '2020-01-01' })).json.error.message).toBe('The exam date must be in the future.');
    expect((await call('GET', '/v1/path/profile')).json.profile.examId).toBe('exit-exam');
  });

  it('changes specialty, exam date and daily time; the preview follows', async () => {
    const before = (await call('GET', '/v1/path/profile')).json.profile.preview;
    const date = `${Number(indiaToday(new Date()).slice(0, 4)) + 2}-03-15`;
    const r = await call('PUT', '/v1/path/profile', { specialtyId: 'general-surgery', targetDate: date, dailyMinutes: 60 });
    expect(r.json.profile).toMatchObject({ specialtyId: 'general-surgery', textbook: 'Bailey & Love 28e', targetDate: date, targetDateSetBy: 'doctor', dailyMinutes: 60 });
    expect(r.json.profile.preview.rounds).toBeGreaterThan(before.rounds);
  });

  it('two saves from two devices at once both land', async () => {
    const [a, b] = await Promise.all([
      call('PUT', '/v1/path/profile', { dailyMinutes: 45 }),
      call('PUT', '/v1/path/profile', { specialtyId: 'general-medicine' }),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect((await call('GET', '/v1/path/profile')).json.profile).toMatchObject({ dailyMinutes: 45, specialtyId: 'general-medicine' });
  });

  it('"Read my first topic" completes onboarding; the next app start goes home', async () => {
    const r = await call('PUT', '/v1/path/profile', { complete: true });
    expect(r.json.profile.step).toBe('done');
    const at = r.json.profile.completedAt;
    expect(at).toBeTruthy();
    // Every answer stays changeable (R1-10), and finishing stays finished.
    const later = await call('PUT', '/v1/path/profile', { segment: 'practice' });
    expect(later.json.profile).toMatchObject({ segment: 'practice', residencyYear: null, specialtyId: 'general-medicine', examId: 'usmle-step3', step: 'done', completedAt: at });
    expect((await call('GET', '/v1/path/profile')).json.profile.step).toBe('done');
  });
});

describe('two first saves from two devices at once', () => {
  it('both answers survive: the second merges into the first instead of overwriting it', async () => {
    const other = `+9196${String(Date.now()).slice(-8)}`;
    await call('POST', '/v1/auth/start', { phone: other }, '');
    const s = await call('POST', '/v1/auth/verify', { phone: other, code: CODE, termsVersion: TERMS_VERSION }, '');
    const token = s.json.accessToken as string;
    const [a, b] = await Promise.all([
      call('PUT', '/v1/path/profile', { segment: 'pg', dailyMinutes: 45 }, token),
      call('PUT', '/v1/path/profile', { segment: 'pg', examId: 'ini-cet' }, token),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect((await call('GET', '/v1/path/profile', undefined, token)).json.profile).toMatchObject({ segment: 'pg', dailyMinutes: 45, examId: 'ini-cet' });
  });
});
