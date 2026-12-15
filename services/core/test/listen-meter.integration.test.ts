import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { DAY_START_HOUR, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dayAt } from '../src/modules/billing/domain/day';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

/**
 * Listening on the meter (R1-25 P4, server plan §4 and v2 M3/M4), the server's narrative: a free doctor listens and
 * the minutes count by clock → the warning is due at 5 minutes left → listening stops at the end of the block playing
 * (the default rule) → the limit holds → offline spans sent later are counted once, on their own day, capped, and a
 * replay changes nothing → a span that uses up today records the stop → future, too old, overlapping and foreign spans
 * are refused or cut → a subscriber is unlimited (a plan bought later refunds nothing) → the taster is exempt.
 * No test reads an exact wall-clock time: times are relative to the database's or the process's now.
 */

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000';
const run = String(Date.now()).slice(-8);
const phone = (p: string) => `+9197${p}${run.slice(1)}`;
const book = `listen-meter-book-${run}`;
const slug = `listen-meter-topic-${run}`;
const TASTER = 'fever-of-unknown-origin';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const pack = JSON.parse(readFileSync(new URL('../../../content/medicine/fever-of-unknown-origin.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';
const L = `/v1/learning/topics/${slug}`;
const M = '/v1/meter/listened';
/** An hour into the reading day `daysBack` days ago (India, the doctors' zone), so spans never cross a day start. */
const intoPastDay = (daysBack: number) => dayAt(new Date(Date.now() - daysBack * 86_400_000), 'Asia/Kolkata', DAY_START_HOUR).startsAt.getTime() + 3600_000;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
const doc: Record<'asha' | 'ravi' | 'meena' | 'paid' | 'busy' | 'both' | 'lapsed', { token: string; id: string }> = {} as never;
const RC = 'rc-listen-secret';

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
/** The cursor `s` seconds back, and the current day's start with it, so 4 am IST never clips the rewound time (review LOW 1). */
const rewind = (id: string, s = 30) =>
  sql`update billing.meter_days set last_beat_at = now() - make_interval(secs => ${s}), starts_at = least(starts_at, now() - make_interval(secs => ${s})) where doctor_id = ${id} and last_beat_at is not null and starts_at <= now() and ends_at > now()`;
const listenBeat = (who: { token: string }, blockId: string, topicSlug = slug) =>
  call('POST', '/v1/meter/consume', { beatId: randomUUID(), topicSlug, blockId, seconds: 30, mode: 'listen' }, who.token);
/** Listens `minutes` in 30 s listen beats, each 30 s of real time after the one before. */
const listen = async (who: { token: string; id: string }, minutes: number, blockId: string, topicSlug = slug) => {
  let last: Json = {};
  for (let i = 0; i < minutes * 2; i++) {
    await rewind(who.id);
    const r = await listenBeat(who, blockId, topicSlug);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    last = r.json.meter;
  }
  return last;
};
const put = (who: { token: string }, blockId: string) => {
  const now = new Date().toISOString();
  return call('PUT', `${L}/position`, { blockId, at: now, sentAt: now }, who.token);
};
const ago = (s: number) => new Date(Date.now() - s * 1000).toISOString();
const span = (startedAt: string, seconds: number, blockId = 'b-kinds', topicSlug = slug, spanId: string = randomUUID()) => ({ spanId, topicSlug, blockId, startedAt, seconds });
const send = (who: { token: string }, spans: Json[], sentAt = new Date().toISOString()) => call('POST', M, { spans, sentAt }, who.token);
const spansOf = (id: string) => sql`select id, seconds, counted_seconds, day_id from billing.meter_listen_spans where doctor_id = ${id} order by started_at`;
/** A store event for the doctor, as RevenueCat sends it (the shared secret in `authorization`). */
const storeHook = async (type: string, appUserId: string, extra: Json = {}) => {
  const event = { id: randomUUID(), type, app_user_id: appUserId, product_id: 'skillrx_monthly', original_transaction_id: `otx-listen-${run}`, event_timestamp_ms: Date.now(), ...extra };
  const res = await app.getHttpAdapter().getInstance().inject({ method: 'POST', url: '/v1/billing/webhooks/revenuecat', payload: { api_version: '1.0', event }, headers: { authorization: RC } });
  return res.statusCode;
};
const daysOf = (id: string) => sql`select id, starts_at, ends_at, used_seconds from billing.meter_days where doctor_id = ${id} order by starts_at`;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  const adminPhone = phone('0');
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone], REVENUECAT_WEBHOOK_SECRET: RC });
  admin = await signIn(adminPhone);
  await call('PATCH', '/v1/me', { displayName: 'Listen Meter Admin' }, admin);
  for (const [k, p] of [['asha', '1'], ['ravi', '2'], ['meena', '3'], ['paid', '4'], ['busy', '5'], ['both', '6'], ['lapsed', '7']] as const) {
    const token = await signIn(phone(p));
    doc[k] = { token, id: (await call('GET', '/v1/me', undefined, token)).json.id as string };
  }
  await call('PUT', `${A}/books/${book}`, { title: 'Sample Textbook', edition: '1e', shortLabel: 'SF1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  await call('PUT', `${A}/books/${book}/chapters/20`, { title: 'Fever of Unknown Origin', pages: { from: 145, to: 151 } }, admin);
  const topic = structuredClone(fixture);
  topic.topic.slug = slug;
  topic.topic.book = book;
  // A second section, so the note has two (the section rule's unit tests use the same shape).
  const at = (topic.blocks as Json[]).findIndex((b) => b.id === 'b-cycle');
  (topic.blocks as Json[]).splice(at, 0, { type: 'heading', id: 'h-more', level: 1, text: '2 · More of the fixture', minutes: 4, page: { from: 12 } });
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

describe('a free doctor listens, is warned at five minutes left, stops at a block end, and offline listening is counted later', () => {
  it('needs a signed-in doctor', async () => {
    expect((await call('POST', M, { spans: [], sentAt: new Date().toISOString() }, '')).status).toBe(401);
  });

  it('listens to the taster: exempt, never counted, offline spans not kept', async () => {
    expect((await listen(doc.asha, 3, 'b-fuo-definition', TASTER))).toMatchObject({ state: 'exempt', warnInSeconds: null });
    const r = await send(doc.asha, [span(ago(3600), 600, 'b-fuo-definition', TASTER)]);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.spans[0]).toMatchObject({ outcome: 'exempt', countedSeconds: 0 });
    expect(await spansOf(doc.asha.id)).toHaveLength(0);
    expect(await daysOf(doc.asha.id)).toHaveLength(0);
  });

  it('listen beats count by clock, kept as listen beats; the warning is due when five minutes are left', async () => {
    const start = (await call('GET', `/v1/meter/topics/${slug}`, undefined, doc.asha.token)).json.meter;
    expect(start).toMatchObject({ state: 'free', warnInSeconds: 600, listenStop: 'block' });
    expect(await listen(doc.asha, 9, 'b-definition')).toMatchObject({ state: 'free', usedSeconds: 540, warnInSeconds: 60 });
    // Listen-place saves are P5's; here the reader's position saves move reach, each just after a beat (no charge).
    for (const b of ['h-what', 'b-definition', 'b-kinds']) expect((await put(doc.asha, b)).json.furthestBlockId).toBe(b);
    expect(await listen(doc.asha, 0.5, 'b-kinds')).toMatchObject({ state: 'free', warnInSeconds: 30 });
    expect(await listen(doc.asha, 0.5, 'b-kinds')).toMatchObject({ state: 'lastFive', usedSeconds: 600, remainingSeconds: 300, warnInSeconds: 0 });
    const modes = await sql`select mode, count(*)::int as n from billing.meter_beats where doctor_id = ${doc.asha.id} group by mode`;
    expect(modes.map((m) => [m.mode, m.n])).toEqual([['listen', 20]]);
  });

  it('the beat that uses the 15th minute stops listening at the end of the block playing; nothing past it is recorded', async () => {
    const m = await listen(doc.asha, 5, 'b-kinds');
    expect(m).toMatchObject({ state: 'limit', usedSeconds: 900, remainingSeconds: 0, stopBlockId: 'b-kinds', listenStop: 'block' });
    expect((await put(doc.asha, 'b-kinds')).status).toBe(200);
    const past = await put(doc.asha, 'b-pearl');
    expect(past.status).toBe(402);
    expect(past.json.error.code).toBe('METER_LIMIT');
    expect((await listen(doc.asha, 1, 'b-kinds')).usedSeconds).toBe(900);
  });

  it("yesterday's offline listening is counted once, on yesterday's own day, capped at its allowance; today is untouched", async () => {
    const t0 = intoPastDay(1);
    const at = (s: number) => new Date(t0 + s * 1000).toISOString();
    const spans = [span(at(0), 600), span(at(600), 600), span(at(100), 200)];
    const r = await send(doc.asha, spans);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.spans).toEqual([
      { spanId: spans[0]!.spanId, outcome: 'counted', countedSeconds: 600, reason: null },
      { spanId: spans[1]!.spanId, outcome: 'counted', countedSeconds: 300, reason: 'over_allowance' },
      { spanId: spans[2]!.spanId, outcome: 'counted', countedSeconds: 0, reason: 'overlap' },
    ]);
    expect(r.json.meter).toMatchObject({ state: 'limit', usedSeconds: 900 });
    const days = await daysOf(doc.asha.id);
    expect(days).toHaveLength(2);
    expect(days[0]!.used_seconds).toBe(900);
    expect(new Date(days[0]!.ends_at).getTime()).toBeLessThanOrEqual(new Date(days[1]!.starts_at).getTime());
    const credits = await sql`select count(*)::int as n from billing.meter_credits where day_id = ${days[0]!.id}`;
    expect(credits[0]!.n).toBe(1);
    // A past day gets the allowance cap only: no stop is recorded for it.
    expect(await sql`select 1 from billing.meter_stops where day_id = ${days[0]!.id}`).toHaveLength(0);

    // Sent again (the device never heard back): nothing changes.
    const again = await send(doc.asha, spans);
    expect(again.json.spans.map((s: Json) => [s.outcome, s.countedSeconds])).toEqual([['replayed', 600], ['replayed', 300], ['replayed', 0]]);
    expect(await spansOf(doc.asha.id)).toHaveLength(3);
    expect((await daysOf(doc.asha.id))[0]!.used_seconds).toBe(900);
  });

  it('refuses a span from the future, one older than 7 days, one of a note that is not live; today at the limit counts nothing', async () => {
    const sentAt = new Date().toISOString();
    const r = await send(doc.asha, [
      span(new Date(Date.now() + 60_000).toISOString(), 60),
      span(ago(8 * 86_400), 600),
      span(ago(3600), 60, 'b-1', 'no-such-note'),
      span(ago(200), 100),
    ], sentAt);
    expect(r.json.spans.map((s: Json) => [s.outcome, s.reason])).toEqual([['dropped', 'future'], ['dropped', 'too_old'], ['dropped', 'not_live'], ['counted', 'over_allowance']]);
    expect(r.json.spans[3].countedSeconds).toBe(0);
    expect(await spansOf(doc.asha.id)).toHaveLength(4);
  });

  it('a span id another doctor used is a conflict, and nothing of that request is kept', async () => {
    const [mine] = await spansOf(doc.asha.id);
    const r = await send(doc.ravi, [span(ago(3600), 60), span(ago(7200), 60, 'b-kinds', slug, mine!.id as string)]);
    expect(r.status).toBe(409);
    expect(r.json.error.code).toBe('CONFLICT');
    expect(await spansOf(doc.ravi.id)).toHaveLength(0);
    expect(await daysOf(doc.ravi.id)).toHaveLength(0);
  });

  it('bad bodies are refused: a repeated id, too many spans, a span too long, unknown fields', async () => {
    const one = span(ago(600), 60);
    for (const body of [
      { spans: [one, one], sentAt: new Date().toISOString() },
      { spans: Array.from({ length: 51 }, () => span(ago(600), 1)), sentAt: new Date().toISOString() },
      { spans: [span(ago(2000), 901)], sentAt: new Date().toISOString() },
      { spans: [{ ...span(ago(600), 60), countedSeconds: 60 }], sentAt: new Date().toISOString() },
    ])
      expect((await call('POST', M, body, doc.ravi.token)).status).toBe(400);
  });

  it('offline spans that use up today record the stop in their topic, capped by reach; a span still running is cut to now', async () => {
    const meena = doc.meena;
    for (const b of ['h-what', 'b-definition', 'b-kinds']) expect((await put(meena, b)).status).toBe(200);
    // Her day began three hours ago (whatever the hour of the run), so the spans below are today's.
    await sql`update billing.meter_days set starts_at = now() - interval '3 hours' where doctor_id = ${meena.id}`;
    const before = (await call('GET', '/v1/meter', undefined, meena.token)).json.meter.usedSeconds as number;
    const r = await send(meena, [span(ago(50 * 60), 900, 'b-pearl'), span(ago(30 * 60), 900, 'b-pearl'), span(ago(100), 900, 'b-pearl')]);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    const counted = (r.json.spans as Json[]).reduce((n, s) => n + (s.countedSeconds as number), 0);
    expect(counted).toBe(900 - before);
    expect(r.json.meter).toMatchObject({ state: 'limit', usedSeconds: 900 });
    // The stop: the span's block (b-pearl), but no more than one block past the furthest reached (b-kinds).
    const m = (await call('GET', `/v1/meter/topics/${slug}`, undefined, meena.token)).json.meter;
    expect(m).toMatchObject({ state: 'limit', stopBlockId: 'q-definition-check' });
    expect((await put(meena, 'b-pearl')).status).toBe(402);
    const kept = await spansOf(meena.id);
    expect(kept).toHaveLength(3);
    expect(kept[2]!.seconds).toBeGreaterThanOrEqual(90);
    expect(kept[2]!.seconds).toBeLessThanOrEqual(101);
  });

  it('a day holds at most 200 spans; more are dropped', async () => {
    const t0 = intoPastDay(2);
    const batch = (from: number) => Array.from({ length: 50 }, (_, i) => span(new Date(t0 + (from + i) * 2000).toISOString(), 1));
    for (let k = 0; k < 4; k++) expect((await send(doc.busy, batch(k * 50))).json.spans.every((s: Json) => s.outcome === 'counted')).toBe(true);
    const more = await send(doc.busy, batch(200).slice(0, 1));
    expect(more.json.spans[0]).toMatchObject({ outcome: 'dropped', reason: 'too_many' });
    expect(await spansOf(doc.busy.id)).toHaveLength(200);
  });
});

describe('a subscriber listens unlimited; a plan bought later refunds nothing', () => {
  it('listen beats are unlimited, no warning; a span after the plan began is exempt, one before it is counted', async () => {
    const p = doc.paid;
    await sql`insert into billing.entitlements (doctor_id, plan, status, period_start, period_end, source) values (${p.id}, 'yearly', 'active', now() - interval '1 hour', now() + interval '365 days', 'grant')`;
    expect(await listen(p, 2, 'b-algorithm')).toMatchObject({ state: 'unlimited', warnInSeconds: null });
    const r = await send(p, [span(ago(30 * 60), 600), span(ago(3 * 3600), 300)]);
    expect(r.json.spans.map((s: Json) => [s.outcome, s.countedSeconds])).toEqual([['exempt', 0], ['counted', 300]]);
    expect(r.json.meter.state).toBe('unlimited');
    expect(await spansOf(p.id)).toHaveLength(1);
  });
});

describe('offline spans and beats never count the same minutes (review M1)', () => {
  it('a span over minutes listen beats already counted counts nothing more; time no beat covered still counts', async () => {
    const d = doc.both;
    await listen(d, 5, 'b-definition');
    // Her day began three hours ago (whatever the hour of the run), so every span below is today's.
    await sql`update billing.meter_days set starts_at = now() - interval '3 hours' where doctor_id = ${d.id}`;
    // The beats were sent fast (the clock rewound between them); lay their counted time end to end, as 5 real minutes
    // starting ten minutes ago, so a span can cover exactly them.
    const t0 = Date.now() - 600_000;
    const beats = await sql`select id, counted_from, counted_seconds from billing.meter_beats where doctor_id = ${d.id} order by received_at`;
    expect(beats).toHaveLength(10);
    expect(beats.every((b) => b.counted_from !== null && b.counted_seconds === 30)).toBe(true);
    for (const [i, b] of beats.entries()) await sql`update billing.meter_beats set counted_from = ${new Date(t0 + i * 30_000)} where id = ${b.id}`;
    const used = async () => (await call('GET', '/v1/meter', undefined, d.token)).json.meter.usedSeconds as number;
    expect(await used()).toBe(300);

    const at = (s: number) => new Date(t0 + s * 1000).toISOString();
    // Inside the beats; before them (touching); across their end.
    const inside = span(at(30), 240);
    const before = span(at(-120), 120);
    const across = span(at(240), 180);
    const r = await send(d, [inside, before, across]);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    const [a, b, c] = r.json.spans as Json[];
    // No double charge: the minutes the beats counted count 0.
    expect(a).toMatchObject({ outcome: 'counted', countedSeconds: 0, reason: 'overlap' });
    // No free time: what no beat covered counts (a request's latency moves a span by milliseconds, so ±1 s).
    expect(b!.countedSeconds).toBeGreaterThanOrEqual(119);
    expect(b!.countedSeconds).toBeLessThanOrEqual(120);
    expect(c).toMatchObject({ outcome: 'counted', reason: 'overlap' });
    expect(c!.countedSeconds).toBeGreaterThanOrEqual(119);
    expect(c!.countedSeconds).toBeLessThanOrEqual(120);
    expect(await used()).toBe(300 + (b!.countedSeconds as number) + (c!.countedSeconds as number));
  });

  it('a listen beat right after a span does not count the span\'s minutes again (the cursor moved to its end)', async () => {
    const d = doc.both;
    const before = (await call('GET', '/v1/meter', undefined, d.token)).json.meter.usedSeconds as number;
    // A span that ran until a moment ago, then a beat at once: the beat finds the cursor at the span's end.
    const r = await send(d, [span(ago(60), 60)]);
    const counted = r.json.spans[0].countedSeconds as number;
    expect(counted).toBeGreaterThan(0);
    const after = (await listenBeat(d, 'b-definition')).json.meter.usedSeconds as number;
    expect(after - before - counted).toBeLessThanOrEqual(2);
  });
});

describe('a plan is judged by its dates at the span\'s start, not its status now (review M2)', () => {
  it('a store plan that lapsed after the span still covers it; a span after it lapsed is counted', async () => {
    const d = doc.lapsed;
    const DAY = 86_400_000;
    expect(await storeHook('INITIAL_PURCHASE', d.id, { expiration_at_ms: Date.now() + 30 * DAY, event_timestamp_ms: Date.now() - 2 * DAY })).toBe(200);
    // The store says it ended an hour ago (the doctor was offline): the plan is `expired`, its period cut to that end.
    expect(await storeHook('EXPIRATION', d.id, { expiration_at_ms: Date.now() - 3600_000 })).toBe(200);
    const [plan] = await sql`select status, period_end from billing.entitlements where doctor_id = ${d.id}`;
    expect(plan!.status).toBe('expired');
    expect((await call('GET', '/v1/meter', undefined, d.token)).json.meter.state).not.toBe('unlimited');
    const r = await send(d, [span(ago(3 * 3600), 600), span(ago(30 * 60), 300)]);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.spans.map((s: Json) => [s.outcome, s.countedSeconds])).toEqual([['exempt', 0], ['counted', 300]]);
  });

  it('a refunded plan covers nothing: the money came back', async () => {
    const d = doc.lapsed;
    await sql`update billing.entitlements set status = 'refunded' where doctor_id = ${d.id}`;
    const r = await send(d, [span(ago(5 * 3600), 120)]);
    expect(r.json.spans[0]).toMatchObject({ outcome: 'counted', countedSeconds: 120 });
  });
});
