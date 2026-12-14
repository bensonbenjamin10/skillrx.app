import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, WEBSITE_KEY_HEADER } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AesGcmPhoneSealer } from '../src/adapters/crypto/aes-gcm-phone-sealer';
import { WAITLIST_KEEP_DAYS, WAITLIST_LEAVES_PER_ADDRESS, WAITLIST_PER_ADDRESS, WAITLIST_SENT_KEEP_DAYS } from '../src/modules/engagement/domain/waitlist';
import { WaitlistService } from '../src/modules/engagement/service/waitlist.service';
import { log } from '../src/platform/log';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const run = String(Date.now()).slice(-7);
const KEY = `site-key-${run}-0123456789abcdef0123456789`;
const WAITLIST_KEY = Buffer.alloc(32, 5).toString('base64');
const sealer = new AesGcmPhoneSealer(WAITLIST_KEY);
const JOIN = routes.publicSite.waitlistJoin.path;
const LEAVE = routes.publicSite.waitlistLeave.path;
const PER_DAY = WAITLIST_PER_ADDRESS + 5;
const SPECIALTY = 'general-surgery';
/** The consent wording's date the site sends. */
const V = '2026-12-14';
let n = 0;
/** A new suite-only phone each time: +91 9 then the run and a counter. */
const phone = () => `+919${run.slice(-5)}${String(++n).padStart(4, '0')}`;
const address = () => `49.${(++n >> 8) % 250}.${n % 250}.${1 + (Number(run) % 200)}`;

let app: NestFastifyApplication;
let off: NestFastifyApplication;
let sql: postgres.Sql;

const call = async (on: NestFastifyApplication, path: string, body: unknown, key: string | null = KEY) => {
  const res = await on.getHttpAdapter().getInstance().inject({ method: 'POST', url: path, payload: body as object, headers: key === null ? {} : { [WEBSITE_KEY_HEADER]: key } });
  return { status: res.statusCode, json: res.json() as Json, headers: res.headers };
};
const rowsFor = (p: string) => sql`select *, consent_version::text as consent_version from engagement.waitlist where phone_key = ${sealer.find(p)}`;
const list = () => app.get(WaitlistService);

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from engagement.waitlist_counts`;
  app = await buildTestApp({ DATABASE_URL: url, WEBSITE_API_KEY: [KEY], WAITLIST_ENABLED: true, WAITLIST_KEY, WAITLIST_PER_DAY: 1000 });
  off = await buildTestApp({ DATABASE_URL: url, WEBSITE_API_KEY: [KEY], WAITLIST_KEY });
});
afterAll(async () => {
  await app?.close();
  await off?.close();
  await sql?.end();
});

describe('a visitor asks to be told when a specialty opens', () => {
  it('the site, with its key, lists the number sealed: one row, the same answer every time, no digits kept or logged', async () => {
    const logged = (['info', 'warn', 'error'] as const).map((l) => vi.spyOn(log, l));
    const p = phone();
    const ip = address();
    const first = await call(app, JOIN, { phone: p, specialtyId: SPECIALTY, consent: true, consentVersion: V, ip });
    expect([first.status, first.json, first.headers['cache-control']]).toEqual([200, { state: 'listed' }, 'no-store']);
    expect((await call(app, JOIN, { phone: p, specialtyId: SPECIALTY, consent: true, consentVersion: V, ip })).json).toEqual({ state: 'listed' });
    const rows = await rowsFor(p);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.specialty_id).toBe(SPECIALTY);
    expect(sealer.open(rows[0]!.phone_sealed as string, rows[0]!.phone_key as string)).toBe(p);
    expect(rows[0]!.consent_version).toBe(V);
    const digits = p.slice(3);
    const stored = JSON.stringify(await sql`select * from engagement.waitlist`) + JSON.stringify(await sql`select * from engagement.waitlist_counts`);
    expect(stored).not.toContain(digits);
    expect(stored).not.toContain(ip);
    expect(JSON.stringify(logged.map((s) => s.mock.calls))).not.toContain(digits);
    logged.forEach((s) => s.mockRestore());
  });

  it('leaving takes the number off every list, and answers the same for a number never listed', async () => {
    const p = phone();
    await call(app, JOIN, { phone: p, specialtyId: SPECIALTY, consent: true, consentVersion: V, ip: address() });
    await call(app, JOIN, { phone: p, specialtyId: 'obgyn', consent: true, consentVersion: V, ip: address() });
    expect((await rowsFor(p)).length).toBe(2);
    expect((await call(app, LEAVE, { phone: p, ip: address() })).json).toEqual({ state: 'left' });
    expect(await rowsFor(p)).toHaveLength(0);
    expect((await call(app, LEAVE, { phone: phone(), ip: address() })).json).toEqual({ state: 'left' });
  });

  it('joining again renews the row: today, the new wording, not yet sent', async () => {
    const p = phone();
    const then = new Date(Date.now() - 400 * 86_400_000);
    await list().join({ phone: p, specialtyId: SPECIALTY, consent: true, consentVersion: '2026-01-01', ip: address() }, then);
    await sql`update engagement.waitlist set notified_at = ${then} where phone_key = ${sealer.find(p)}`;
    await list().join({ phone: p, specialtyId: SPECIALTY, consent: true, consentVersion: V, ip: address() });
    const [row] = await rowsFor(p);
    expect([row!.consent_version, row!.notified_at]).toEqual([V, null]);
    expect(Date.now() - (row!.created_at as Date).getTime()).toBeLessThan(60_000);
  });

  it('takes only what the form sends: an Indian mobile, a catalogue specialty, the ticked consent', async () => {
    const ip = address();
    const bad: Json[] = [
      { phone: '+14155550100', specialtyId: SPECIALTY, consent: true, consentVersion: V, ip },
      { phone: '+919812345678', specialtyId: 'astrology', consent: true, consentVersion: V, ip },
      { phone: '+919812345678', specialtyId: SPECIALTY, consent: false, ip },
      { phone: '+919812345678', specialtyId: SPECIALTY, ip },
      { phone: '+919812345678', specialtyId: SPECIALTY, consent: true, consentVersion: V, ip, name: 'extra' },
      { phone: '+919812345678', specialtyId: SPECIALTY, consent: true, ip },
      { phone: '+919812345678', specialtyId: SPECIALTY, consent: true, consentVersion: '14 Dec', ip },
    ];
    for (const body of bad) expect((await call(app, JOIN, body)).json.error?.code, JSON.stringify(body)).toBe('VALIDATION_FAILED');
  });

  it('is only for the site, and off until switched on', async () => {
    const body = { phone: phone(), specialtyId: SPECIALTY, consent: true, consentVersion: V, ip: address() };
    expect((await call(app, JOIN, body, null)).json.error.code).toBe('UNAUTHENTICATED');
    expect((await call(app, JOIN, body, `${KEY}x`)).json.error.code).toBe('UNAUTHENTICATED');
    expect((await call(off, JOIN, body)).status).toBe(503);
    expect((await call(off, LEAVE, { phone: body.phone, ip: body.ip })).status).toBe(503);
    expect(await rowsFor(body.phone)).toHaveLength(0);
  });
});

describe("the list's shares of a day", () => {
  it('an address gets its share exactly, even sent all at once; then RATE_LIMITED and nothing kept', async () => {
    const ip = address();
    const at = new Date(Date.UTC(2031, 6, 2, 4, 30));
    const phones = Array.from({ length: WAITLIST_PER_ADDRESS + 4 }, phone);
    const out = await Promise.all(phones.map((p) => list().join({ phone: p, specialtyId: SPECIALTY, consent: true, consentVersion: V, ip }, at).then(() => 'ok', (e: { code: string }) => e.code)));
    expect(out.filter((o) => o === 'ok')).toHaveLength(WAITLIST_PER_ADDRESS);
    expect(out.filter((o) => o === 'RATE_LIMITED')).toHaveLength(4);
    const kept = await sql`select count(*)::int as c from engagement.waitlist where phone_key in ${sql(phones.map((p) => sealer.find(p)))}`;
    expect(kept[0]!.c).toBe(WAITLIST_PER_ADDRESS);
  });

  it("an address that used its joins can still take a number off, up to leaves' own share", async () => {
    const ip = address();
    const at = new Date(Date.UTC(2031, 6, 4, 4, 30));
    for (let i = 0; i < WAITLIST_PER_ADDRESS; i++) await list().join({ phone: phone(), specialtyId: SPECIALTY, consent: true, consentVersion: V, ip }, at);
    const extra = await list().join({ phone: phone(), specialtyId: SPECIALTY, consent: true, consentVersion: V, ip }, at).then(() => null, (e: { code: string; details: Json }) => [e.code, e.details.cap]);
    expect(extra).toEqual(['RATE_LIMITED', 'visitor']);
    const leaves: string[] = [];
    for (let i = 0; i < WAITLIST_LEAVES_PER_ADDRESS + 1; i++) leaves.push(await list().leave({ phone: phone(), ip }, at).then(() => 'ok', (e: { code: string }) => e.code));
    expect(leaves.filter((o) => o === 'ok')).toHaveLength(WAITLIST_LEAVES_PER_ADDRESS);
    expect(leaves.at(-1)).toBe('RATE_LIMITED');
  });

  it("the day's total holds across addresses, sent at once, and a refusal by it counts nothing for the address", async () => {
    const at = new Date(Date.UTC(2031, 6, 3, 4, 30));
    const small = await buildTestApp({ DATABASE_URL: url, WEBSITE_API_KEY: [KEY], WAITLIST_ENABLED: true, WAITLIST_KEY, WAITLIST_PER_DAY: PER_DAY });
    try {
      const join = (ip: string) => small.get(WaitlistService).join({ phone: phone(), specialtyId: SPECIALTY, consent: true, consentVersion: V, ip }, at).then(() => 'ok', (e: { code: string; details: Json }) => `${e.code}:${e.details.cap}`);
      const out = await Promise.all(Array.from({ length: PER_DAY + 4 }, () => join(address())));
      expect(out.filter((o) => o === 'ok')).toHaveLength(PER_DAY);
      expect(out.filter((o) => o === 'RATE_LIMITED:shared')).toHaveLength(4);
      const counts = await sql`select kind, sum(count)::int as c from engagement.waitlist_counts where day = '2031-07-03' group by kind order by kind`;
      expect(counts.map((c) => [c.kind, c.c])).toEqual([['address', PER_DAY], ['all', PER_DAY]]);
    } finally {
      await small.close();
    }
  });
});

describe("the list's clock", () => {
  it('deletes counts of days gone by, numbers listed about 18 months ago, and numbers sent a week ago', async () => {
    // The real clock, so the delete reaches only this test's rows (others' rows are newer than any cutoff).
    const now = new Date();
    const [old, fresh, sentOld, sentNew] = [phone(), phone(), phone(), phone()];
    const day = 86_400_000;
    const at = (p: string, made: Date, notified: Date | null) =>
      sql`insert into engagement.waitlist (phone_key, phone_sealed, specialty_id, consent_version, created_at, notified_at) values (${sealer.find(p)}, ${sealer.seal(p)}, ${SPECIALTY}, ${V}, ${made}, ${notified})`;
    await at(old, new Date(now.getTime() - (WAITLIST_KEEP_DAYS + 1) * day), null);
    await at(fresh, new Date(now.getTime() - (WAITLIST_KEEP_DAYS - 1) * day), null);
    await at(sentOld, new Date(now.getTime() - 30 * day), new Date(now.getTime() - (WAITLIST_SENT_KEEP_DAYS + 1) * day));
    await at(sentNew, new Date(now.getTime() - 30 * day), new Date(now.getTime() - day));
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
    const yesterday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(now.getTime() - day));
    await sql`insert into engagement.waitlist_counts (day, kind, key, count) values (${yesterday}, 'leave', ${`t-${run}`}, 3), (${today}, 'leave', ${`t-${run}`}, 1) on conflict do nothing`;
    await list().purge(now);
    const left = async (p: string) => (await rowsFor(p)).length;
    expect([await left(old), await left(fresh), await left(sentOld), await left(sentNew)]).toEqual([0, 1, 0, 1]);
    const days = (await sql`select day::text as d from engagement.waitlist_counts where key = ${`t-${run}`}`).map((r) => r.d);
    expect(days).toEqual([today]);
  });
});
