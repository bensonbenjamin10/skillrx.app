import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, TERMS_VERSION } from '@skillrx/contracts';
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
const adminPhone = `+91985${run.slice(1)}`;
const doctorPhone = `+91984${run.slice(1)}`;
const paidPhone = `+91983${run.slice(1)}`;
const thirdPhone = `+91982${run.slice(1)}`;
const savesPhone = `+91981${run.slice(1)}`;
const forgerPhone = `+91980${run.slice(1)}`;
const book = `meter-book-${run}`;
const slug = `meter-topic-${run}`;
const TASTER = 'fever-of-unknown-origin';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
// The taster less the concepts it declares: a concept has one live home, and other suites publish the same pack.
const { concepts: _concepts, ...pack } = JSON.parse(readFileSync(new URL('../../../content/medicine/fever-of-unknown-origin.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';
const L = `/v1/learning/topics/${slug}`;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let paid = '';
let doctorId = '';

const call = async (method: Method, path: string, body?: unknown, token = doctor) => {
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
/**
 * The doctor's last beat came `s` seconds ago (the clock is the server's): the next beat may count that much. The
 * current day's start moves back with it (never forward), so the day's start (L3) never clips the rewound time when
 * the run falls in the minute after 4 am IST (review LOW 1). Test-only: production code never writes the DB by hand.
 */
const rewind = (s: number, id = doctorId) =>
  sql`update billing.meter_days set last_beat_at = now() - make_interval(secs => ${s}), starts_at = least(starts_at, now() - make_interval(secs => ${s})) where doctor_id = ${id} and last_beat_at is not null and starts_at <= now() and ends_at > now()`;
const beat = (blockId: string, topicSlug = slug, token = doctor, beatId: string = randomUUID()) =>
  call('POST', '/v1/meter/consume', { beatId, topicSlug, blockId, seconds: 30 }, token);
/** Reads `minutes` in 30 s beats, each 30 s of real time after the one before. */
const read = async (minutes: number, blockId: string, topicSlug = slug) => {
  let last: Json = {};
  for (let i = 0; i < minutes * 2; i++) {
    await rewind(30);
    const r = await beat(blockId, topicSlug);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    last = r.json.meter;
  }
  return last;
};
const put = (blockId: string, path = L) => {
  const now = new Date().toISOString();
  return call('PUT', `${path}/position`, { blockId, at: now, sentAt: now });
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  paid = await signIn(paidPhone);
  doctorId = (await call('GET', '/v1/me')).json.id as string;
  await call('PATCH', '/v1/me', { displayName: 'Meter Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Sample Textbook', edition: '1e', shortLabel: 'SF1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  await call('PUT', `${A}/books/${book}/chapters/20`, { title: 'Fever of Unknown Origin', pages: { from: 145, to: 151 } }, admin);
  const topic = structuredClone(fixture);
  topic.topic.slug = slug;
  topic.topic.book = book;
  await publish(topic);
  const taster = structuredClone(pack);
  taster.topic.book = book;
  taster.drafting.draftedAt = new Date().toISOString();
  await publish(taster);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a doctor reads free, reaches the limit at a block boundary, and gets their free time back the next day', () => {
  it('the meter and the plans need a signed-in doctor', async () => {
    for (const [m, p] of [['GET', '/v1/meter'], ['GET', '/v1/plans'], ['POST', '/v1/meter/consume'], ['GET', `/v1/meter/topics/${slug}`]] as const)
      expect((await call(m, p, m === 'POST' ? {} : undefined, '')).status).toBe(401);
  });

  it('starts free: 15 minutes, nothing used; the plans are the configured placeholders and checkout is not open', async () => {
    expect((await call('GET', '/v1/meter')).json.meter).toMatchObject({ state: 'free', allowanceSeconds: 900, usedSeconds: 0, remainingSeconds: 900, timezone: 'Asia/Kolkata' });
    const plans = (await call('GET', '/v1/plans')).json;
    expect(plans.plans.map((p: Json) => [p.id, p.priceInr])).toEqual([['yearly', 3999], ['monthly', 499]]);
    expect(plans).toMatchObject({ checkoutAvailable: false, storeAvailable: false, freeMinutesPerDay: 15 });
  });

  it('the public website reads the same prices with no sign-in, also while checkout is not open, and may cache them', async () => {
    const signedIn = (await call('GET', '/v1/plans')).json;
    const res = await app.getHttpAdapter().getInstance().inject({ method: 'GET', url: routes.billing.publicPlans.path });
    expect(res.statusCode).toBe(200);
    expect(res.headers['cache-control']).toBe('public, max-age=300');
    // The same prices; the paid cards' lines are the website board's own (Ask Rx named, as on its Free card).
    const { storeAvailable: _store, benefits: _app, ...open } = signedIn;
    expect(res.json()).toEqual({ ...open, benefits: ['No daily reading limit', 'Every note and question', 'Ask Rx, 30 answers a day', 'Phone, tablet and web'] });
    expect(res.json()).toMatchObject({ checkoutAvailable: false });
    // A token changes nothing, and only GET is served.
    expect((await call('GET', routes.billing.publicPlans.path)).json).toEqual(res.json());
    expect((await call('POST', routes.billing.publicPlans.path, {}, '')).status).toBe(404);
  });

  it('reads the taster for 20 minutes: unmetered', async () => {
    expect((await read(20, 'b-fuo-definition', TASTER)).state).toBe('exempt');
    expect((await call('GET', '/v1/meter')).json.meter.usedSeconds).toBe(0);
  });

  it('reads the next topic in beats: free, then the last five minutes', async () => {
    expect((await read(9, 'b-definition')).state).toBe('free');
    // Scrolls on: each save lands just after a beat, so it charges nothing more; reach follows a block at a time.
    for (const b of ['b-definition', 'b-kinds', 'b-pearl']) expect((await put(b)).json.furthestBlockId).toBe(b);
    expect((await read(0.5, 'b-definition')).state).toBe('free');
    expect(await read(0.5, 'b-kinds')).toMatchObject({ state: 'lastFive', usedSeconds: 600, remainingSeconds: 300 });
    expect((await call('GET', `/v1/meter/topics/${slug}`)).json.meter).toMatchObject({ state: 'lastFive', stopBlockId: null });
  });

  it('a duplicate beat id counts once, and concurrent beats never count faster than the clock', async () => {
    await rewind(30);
    const id = randomUUID();
    const [a, b] = await Promise.all([beat('b-kinds', slug, doctor, id), beat('b-kinds', slug, doctor, id)]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect((await call('GET', '/v1/meter')).json.meter.usedSeconds).toBe(630);
    await rewind(30);
    await Promise.all(Array.from({ length: 6 }, () => beat('b-pearl')));
    expect((await call('GET', '/v1/meter')).json.meter.usedSeconds).toBe(660); // six beats in the same 30 s count 30 s
    const beats = await sql`select count(*)::int as n from billing.meter_beats where id = ${id}`;
    expect(beats[0]!.n).toBe(1);
  });

  it('reaches the limit in the pearl block: the doctor may finish it, but nothing past it is recorded', async () => {
    const m = await read(4, 'b-pearl');
    expect(m).toMatchObject({ state: 'limit', usedSeconds: 900, remainingSeconds: 0, stopBlockId: 'b-pearl' });
    expect((await call('GET', '/v1/meter')).json.meter.state).toBe('limit');
    // The topic still opens: what the doctor reads now is never taken away.
    expect((await call('GET', `/v1/topics/${slug}`)).status).toBe(200);
    expect((await call('GET', `${L}/state`)).status).toBe(200);
    expect((await put('b-pearl')).status).toBe(200);
    expect((await put('b-definition')).status).toBe(200); // going back is fine
    const past = await put('b-trap');
    expect(past.status).toBe(402);
    expect(past.json.error.code).toBe('METER_LIMIT');
    // An answer before the stop is recorded; reading on counts nothing more.
    expect((await call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-definition', phase: 'note', chosen: 'A', confidence: 'sure' })).status).toBe(200);
    expect((await read(1, 'b-pearl')).usedSeconds).toBe(900);
    // The taster stays open at the limit.
    expect((await put('b-fuo-definition', `/v1/learning/topics/${TASTER}`)).status).toBe(200);
    expect((await call('GET', `/v1/meter/topics/${TASTER}`)).json.meter.state).toBe('exempt');
  });

  it('the next reading day resets the meter and opens the rest of the note', async () => {
    // The old day ended five minutes ago, so the new one (which starts where it ended) began then.
    await sql`update billing.meter_days set starts_at = starts_at - interval '1 day', ends_at = now() - interval '5 minutes' where doctor_id = ${doctorId}`;
    expect((await call('GET', '/v1/meter')).json.meter).toMatchObject({ state: 'free', usedSeconds: 0 });
    expect((await put('b-trap')).status).toBe(200);
    // The save opened the day and its first session, and counts nothing (R1-181); the beats add their minute.
    expect((await read(1, 'b-trap')).usedSeconds).toBe(60);
    const days = await sql`select count(*)::int as n from billing.meter_days where doctor_id = ${doctorId}`;
    const credits = await sql`select source, seconds from billing.meter_credits where doctor_id = ${doctorId} order by created_at`;
    expect(days[0]!.n).toBe(2);
    expect(credits.map((c) => [c.source, c.seconds])).toEqual([['free_daily', 900], ['free_daily', 900]]);
  });

  it('a doctor with an active plan is unlimited: nothing is counted and nothing is refused', async () => {
    const paidId = (await call('GET', '/v1/me', undefined, paid)).json.id as string;
    await sql`insert into billing.entitlements (doctor_id, plan, status, period_end, source) values (${paidId}, 'yearly', 'active', now() + interval '365 days', 'grant')`;
    const r = await beat('b-algorithm', slug, paid);
    expect(r.json.meter).toMatchObject({ state: 'unlimited', resetsAt: null });
    const days = await sql`select count(*)::int as n from billing.meter_days where doctor_id = ${paidId}`;
    expect(days[0]!.n).toBe(0);
  });

  it('practice answers are rate-limited per doctor; the counted first answer is not', async () => {
    const ask = () => call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-order', phase: 'warmup', chosen: 'B', confidence: 'guess' }, paid);
    const statuses: number[] = [];
    for (let i = 0; i < 32; i++) statuses.push((await ask()).status);
    expect(statuses.slice(0, 31).every((s) => s === 200)).toBe(true); // 1 counted + 30 practice
    expect(statuses[31]).toBe(429);
  });

  it('refuses a beat for a block that is not in the note, and another doctor’s beat id', async () => {
    expect((await beat('nope')).status).toBe(400);
    const id = randomUUID();
    expect((await beat('b-trap', slug, doctor, id)).status).toBe(200);
    expect((await beat('b-trap', slug, await signIn(thirdPhone), id)).status).toBe(409);
  });
});

describe('the server charges progress itself: blocking the beats does not stop the meter (R1-08 review)', () => {
  /** This doctor's counting cursor is `s` seconds back: the next save or answer may count that much. */
  const back = (id: string, s: number) => sql`update billing.meter_days set last_beat_at = now() - make_interval(secs => ${s}), starts_at = least(starts_at, now() - make_interval(secs => ${s})) where doctor_id = ${id} and starts_at <= now() and ends_at > now()`;
  const putAs = (token: string, blockId: string) => {
    const now = new Date().toISOString();
    return call('PUT', `${L}/position`, { blockId, at: now, sentAt: now }, token);
  };

  it('a reader that never sends a beat reaches the limit through position saves; scrolling back keeps what was reached', async () => {
    const token = await signIn(savesPhone);
    const id = (await call('GET', '/v1/me', undefined, token)).json.id as string;
    // Sixteen saves a minute apart: the first opens the day and its session and counts nothing (R1-181); each of the
    // other fifteen counts the minute since the last.
    const order = ['b-definition', 'b-definition', 'b-kinds', 'b-pearl', ...Array<string>(11).fill('b-pearl'), 'b-definition'];
    for (const b of order) {
      await back(id, 60);
      expect((await putAs(token, b)).status).toBe(200);
    }
    const m = (await call('GET', `/v1/meter/topics/${slug}`, undefined, token)).json.meter;
    expect(m).toMatchObject({ state: 'limit', usedSeconds: 900, stopBlockId: 'b-definition' });
    expect((await call('GET', `${L}/state`, undefined, token)).json.furthestBlockId).toBe('b-pearl');
    // Free time ran out after scrolling back to the definition; the pearl, already reached, is still open (M1).
    expect((await putAs(token, 'b-kinds')).status).toBe(200);
    expect((await putAs(token, 'b-pearl')).status).toBe(200);
    expect((await putAs(token, 'b-trap')).status).toBe(402);
    // An answer at a check before the furthest reached is recorded; nothing more is counted.
    expect((await call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-definition', phase: 'note', chosen: 'A', confidence: 'sure' }, token)).status).toBe(200);
    expect((await call('GET', '/v1/meter', undefined, token)).json.meter.usedSeconds).toBe(900);
  });

  it('a save far ahead is the place but not the reach, and a beat naming a far block stops free time one block past the reach (H1)', async () => {
    const token = await signIn(forgerPhone);
    const id = (await call('GET', '/v1/me', undefined, token)).json.id as string;
    expect((await putAs(token, 'b-definition')).json.furthestBlockId).toBe('b-definition');
    // Jumping to the last block saves the place, but reach moves on only as the clock allows: a fresh topic banks a
    // minute (six blocks), the first save spent 20 s of it, so reach stops four blocks on, at the trap.
    expect((await putAs(token, 'b-algorithm')).json.furthestBlockId).toBe('b-trap');
    let m: Json = {};
    for (let i = 0; i < 30 && m.state !== 'limit'; i++) {
      await back(id, 30);
      m = (await beat('b-algorithm', slug, token)).json.meter;
    }
    expect(m).toMatchObject({ state: 'limit', stopBlockId: 'b-india' });
    expect((await putAs(token, 'b-india')).status).toBe(200);
    expect((await putAs(token, 'b-algorithm')).status).toBe(402);
  });

  it('with no free reading configured (FREE_READING_MINUTES=0, which the env allows), the plans still load and say 0', async () => {
    const none = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone], FREE_READING_MINUTES: 0 });
    try {
      const res = await none.getHttpAdapter().getInstance().inject({ method: 'GET', url: '/v1/plans', headers: { authorization: `Bearer ${paid}` } });
      expect(res.statusCode, res.body).toBe(200);
      expect(res.json()).toMatchObject({ freeMinutesPerDay: 0 });
    } finally {
      await none.close();
    }
  });
});
