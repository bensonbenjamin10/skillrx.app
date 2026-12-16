import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { LibraryHome, LibraryPart, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91965${run.slice(1)}`;
const freePhone = `+91964${run.slice(1)}`;
const paidPhone = `+91963${run.slice(1)}`;
// An Obstetrics book of this run, so other suites' Medicine and Surgery fixtures stay out of it. It holds the taster
// (its slug is fixed: billing exempts it by slug) and one ordinary note.
const book = `libmeter-${run}`;
const TASTER = 'fever-of-unknown-origin';
const NOTE = `lm-note-${run}`;
const A = '/v1/admin/content';
const L = '/v1/library/subjects/own';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
// The taster less the concepts it declares: a concept has one live home, and other suites publish the same pack.
const { concepts: _concepts, ...pack } = JSON.parse(readFileSync(new URL('../../../content/medicine/fever-of-unknown-origin.json', import.meta.url), 'utf8')) as Json;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let free = '';
let paid = '';
let paidId = '';
let freeId = '';

const call = async (method: Method, path: string, body: unknown, token: string) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const publish = async (d: Json) => {
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  const published = await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin);
  expect(published.status, JSON.stringify(published.json)).toBe(200);
};
const onboard = async (token: string) => {
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, token);
  await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, token);
};
const get = async (path: string, token: string) => {
  const r = await call('GET', `${L}/${path}`, undefined, token);
  expect(r.status, `${path}: ${JSON.stringify(r.json).slice(0, 400)}`).toBe(200);
  return r.json;
};
/** Every row of part 0 (the book's contents were never imported, so every chapter sits there), slug → metered. */
const meteredRows = async (token: string) => {
  const part = LibraryPart.parse((await get('parts/0', token)).part);
  return Object.fromEntries(part.chapters.flatMap((c) => c.notes.map((n) => [n.slug, n.metered] as const)));
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // Earlier runs' Obstetrics topics start withdrawn (a disposable database), so this run's book is the subject's.
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  free = await signIn(freePhone);
  paid = await signIn(paidPhone);
  paidId = (await call('GET', '/v1/me', undefined, paid)).json.id as string;
  freeId = (await call('GET', '/v1/me', undefined, free)).json.id as string;
  await call('PATCH', '/v1/me', { displayName: 'Meter Library Admin' }, admin);
  expect((await call('PUT', `${A}/books/${book}`, { title: 'Metered book', edition: '1e', shortLabel: 'MB1', specialtyId: 'obgyn' }, admin)).status).toBe(200);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  await call('PUT', `${A}/books/${book}/chapters/20`, { title: 'Fever of Unknown Origin', pages: { from: 145, to: 151 } }, admin);
  const note = structuredClone(fixture);
  Object.assign(note.topic, { slug: NOTE, book, chapter: 1 });
  note.drafting.draftedAt = new Date().toISOString();
  await publish(note);
  const taster = structuredClone(pack);
  taster.topic.book = book;
  taster.drafting.draftedAt = new Date().toISOString();
  await publish(taster);
  await onboard(free);
  await onboard(paid);
});
afterAll(async () => {
  // Leave no live Obstetrics note behind for the suites that follow in this database (they publish the taster themselves).
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug in (${NOTE}, ${TASTER})`;
  await app?.close();
  await sql?.end();
});

describe('the Library says which notes the daily limit stops, so the app never guesses the taster (R1-186)', () => {
  it('a doctor on free reading: the taster is not metered, every other note is, on a part’s rows and Home’s', async () => {
    expect(await meteredRows(free)).toEqual({ [TASTER]: false, [NOTE]: true });
    // Home's rows carry the same answer (the taster is today's, so "Where you stand" lists the other note).
    const home = LibraryHome.parse((await get('home', free)).home);
    expect(home.stand.first.map((n) => [n.slug, n.metered])).toEqual([[NOTE, true]]);
  });

  it('a doctor with a plan (here an admin grant): nothing is metered, the taster included; once it is revoked, the limit is back', async () => {
    expect(await meteredRows(paid)).toEqual({ [TASTER]: false, [NOTE]: true });
    // Granted and revoked the way an admin does it (R1-185's route, the connector card's confirm step).
    const until = new Date(Date.now() + 365 * 86_400_000).toISOString();
    const granted = await call('POST', `/v1/admin/doctors/${paidId}/plan-grants`, { grantId: randomUUID(), plan: 'yearly', endsAt: until, reason: 'R1-186 test' }, admin);
    expect(granted.json.outcome, JSON.stringify(granted.json)).toBe('granted');
    expect(await meteredRows(paid)).toEqual({ [TASTER]: false, [NOTE]: false });
    // The free doctor's answer is hers alone.
    expect(await meteredRows(free)).toEqual({ [TASTER]: false, [NOTE]: true });
    // "Right now": a plan ended (revoke cuts it to now) meters her again.
    expect((await call('POST', `/v1/admin/doctors/${paidId}/plan-grants/revoke`, { reason: 'R1-186 test done' }, admin)).json).toMatchObject({ outcome: 'revoked', ended: 1 });
    expect(await meteredRows(paid)).toEqual({ [TASTER]: false, [NOTE]: true });
  });

  it('the rows keep their promise at the gate: free minutes used up, a metered note is refused past its stop, the taster still saves (review m3)', async () => {
    const put = (topicSlug: string, blockId: string) => {
      const now = new Date().toISOString();
      return call('PUT', `/v1/learning/topics/${topicSlug}/position`, { blockId, at: now, sentAt: now }, free);
    };
    expect((await put(NOTE, 'b-definition')).status).toBe(200);
    // Uses up the day's free reading in 30 s beats, each 30 s of server time after the one before (as meter.integration).
    // Test-only: the rewind writes the meter's clock by hand; production code never does.
    let meter: Json = {};
    for (let i = 0; i < 40 && meter.state !== 'limit'; i++) {
      await sql`update billing.meter_days set last_beat_at = now() - interval '30 seconds', starts_at = least(starts_at, now() - interval '30 seconds')
        where doctor_id = ${freeId} and last_beat_at is not null and starts_at <= now() and ends_at > now()`;
      const r = await call('POST', '/v1/meter/consume', { beatId: randomUUID(), topicSlug: NOTE, blockId: 'b-definition', seconds: 30 }, free);
      expect(r.status, JSON.stringify(r.json)).toBe(200);
      meter = r.json.meter as Json;
    }
    expect(meter).toMatchObject({ state: 'limit', remainingSeconds: 0 });
    // What the rows said still holds now that the limit is reached.
    const rows = await meteredRows(free);
    expect(rows).toEqual({ [TASTER]: false, [NOTE]: true });
    // metered: true → past the stop is refused.
    const past = await put(NOTE, 'b-trap');
    expect(past.status).toBe(402);
    expect(past.json.error.code).toBe('METER_LIMIT');
    // metered: false → the taster still saves.
    expect((await put(TASTER, 'b-fuo-definition')).status).toBe(200);
  });
});
