import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { AD_NOTICE_VERSION, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AccountDeletionService } from '../src/modules/identity';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

/**
 * Ad measurement, walked as doctors walk it (ADR-0023; docs/domains/identity.md, "Ad measurement"): a doctor signs
 * up with the notice's switch as she left it, signs in again, turns it off and on in Me, and deletes her account.
 * After every step the account's value and the history (the proof of what she agreed to) are read from the database.
 */
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';
interface Opts { token?: string; web?: boolean; cookie?: string }

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const WEB = 'https://learner.test';
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+9194${n}${run.slice(1)}`;
const book = `ad-book-${run}`;
const slug = `ad-note-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const LAST_BLOCK = (fixture.blocks as Json[]).at(-1)!.id as string;
const HASH = { signIn: '5f5b72877f8af478d174ef70ddc59845c5a5734744f002be5e3e7a44b1d4dc87', me: '571a87e195034fd04120fffad890bac918b949188ebb0101c9190447360cbdbd' };
const untouched = { allowed: true, touched: false, notice: AD_NOTICE_VERSION, app: '1.0.0' };
const turnedOff = { allowed: false, touched: true, notice: AD_NOTICE_VERSION, app: '1.0.0' };

let app: NestFastifyApplication;
let sql: postgres.Sql;
let source = 0;

const call = async (method: Method, path: string, body: unknown, o: Opts = {}) => {
  // Each call comes from its own network, so the per-source sign-in limits never meet this file's many sign-ins.
  const headers: Record<string, string> = { 'x-forwarded-for': `198.18.${Math.floor(source / 250)}.${(source++ % 250) + 1}` };
  if (o.token) headers.authorization = `Bearer ${o.token}`;
  if (o.web) Object.assign(headers, { 'x-skillrx-client': 'web', origin: WEB });
  if (o.cookie) headers.cookie = o.cookie;
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers });
  const set = res.headers['set-cookie'];
  return { status: res.statusCode, json: res.json() as Json, cookie: ((Array.isArray(set) ? set[0] : set) ?? '').split(';')[0]! };
};
const verify = async (p: string, ad?: unknown, o: Opts = {}) => {
  await call('POST', '/v1/auth/start', { phone: p });
  return call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION, ...(ad === undefined ? {} : { adMeasurement: ad }) }, o);
};
const signIn = async (p: string, ad?: unknown): Promise<{ access: string; refresh: string; id: string; isNew: boolean; allowed: boolean | undefined }> => {
  const r = await verify(p, ad);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return { access: r.json.accessToken as string, refresh: r.json.refreshToken as string, id: r.json.doctor.id as string, isNew: r.json.doctor.isNew as boolean, allowed: r.json.adMeasurement?.allowed as boolean | undefined };
};
const ok = async (r: Promise<{ status: number; json: Json }>): Promise<Json> => {
  const res = await r;
  expect(res.status, JSON.stringify(res.json)).toBe(200);
  return res.json;
};
const code = (r: { status: number; json: Json }) => [r.status, r.json.error?.code];
const put = (token: string, body: unknown) => call('PUT', '/v1/me/ad-measurement', body, { token });
const value = async (id: string) => (await sql`select ad_measurement from identity.doctors where id = ${id}`)[0]?.ad_measurement as boolean | undefined;
/** The history, oldest first, as `source:allowed`. */
const history = async (id: string) => (await sql`select source, allowed from identity.ad_measurement_changes where doctor_id = ${id} order by seq`).map((r) => `${r.source}:${r.allowed ? 'on' : 'off'}`);
const rows = async (id: string) => sql`select * from identity.ad_measurement_changes where doctor_id = ${id} order by seq`;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [phone(0)], CORS_ORIGINS: WEB });
  const admin = (await signIn(phone(0))).access;
  await ok(call('PATCH', '/v1/me', { displayName: 'Ad Admin' }, { token: admin }));
  await ok(call('PUT', `/v1/admin/content/books/${book}`, { title: 'Ad Measurement Textbook', edition: '1e', shortLabel: 'AD1', specialtyId: 'obgyn' }, { token: admin }));
  await ok(call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, { token: admin }));
  const d = structuredClone(fixture);
  d.topic.slug = slug;
  d.topic.book = book;
  const imported = await ok(call('POST', '/v1/admin/content/import', d, { token: admin }));
  await ok(call('POST', `/v1/admin/content/topics/${slug}/publish`, { contentHash: imported.draft.contentHash, note: 'Signed off.' }, { token: admin }));
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('ad measurement: on unless she turns it off, and the proof is kept', () => {
  let asha = { access: '', refresh: '', id: '', isNew: false, allowed: undefined as boolean | undefined };

  it('1. a new doctor who left the notice alone starts on, with the words she was shown on record', async () => {
    asha = await signIn(phone(1), untouched);
    expect([asha.isNew, asha.allowed, await value(asha.id)]).toEqual([true, true, true]);
    const [row] = await rows(asha.id);
    expect(row).toMatchObject({ allowed: true, source: 'sign_up', touched: false, notice_version: AD_NOTICE_VERSION, notice_hash: HASH.signIn, app_version: '1.0.0', terms_version: TERMS_VERSION });
    expect(Math.abs(Date.now() - (row!.created_at as Date).getTime())).toBeLessThan(60_000);
    expect(await history(asha.id)).toEqual(['sign_up:on']);
  });

  it('2. a new doctor who turned it off in the notice starts off, and nothing can have been sent for her', async () => {
    const bina = await signIn(phone(2), turnedOff);
    expect([bina.isNew, bina.allowed, await value(bina.id)]).toEqual([true, false, false]);
    expect((await rows(bina.id))[0]).toMatchObject({ allowed: false, source: 'sign_up', touched: true, notice_hash: HASH.signIn });
  });

  it('3. an older build names no ad measurement: the new account starts off, and signing in again with "on" never turns it on', async () => {
    const chitra = await signIn(phone(3));
    expect([chitra.isNew, chitra.allowed, await value(chitra.id)]).toEqual([true, false, false]);
    expect((await rows(chitra.id))[0]).toMatchObject({ allowed: false, source: 'sign_up', touched: null, notice_version: null, notice_hash: null, app_version: null, terms_version: TERMS_VERSION });
    // She updates the app and signs in again: the notice's switch shows "On" to everyone, and changes nothing for her.
    const again = await signIn(phone(3), untouched);
    expect([again.isNew, again.id, again.allowed, await value(chitra.id)]).toEqual([false, chitra.id, false, false]);
    expect(await history(chitra.id)).toEqual(['sign_up:off']);
  });

  it('4. an account from before this shipped is off, with no row saying otherwise', async () => {
    const id = randomUUID();
    // Written as the old schema wrote a doctor: no ad measurement column named (this database is this test's own).
    await sql`insert into identity.doctors (id, phone_e164) values (${id}, ${phone(8)})`;
    expect(await value(id)).toBe(false);
    const old = await signIn(phone(8), untouched);
    expect([old.id, old.isNew, old.allowed, await history(id)]).toEqual([id, false, false, []]);
  });

  it('5. words this server does not hold can never make a yes; the version is kept and nothing is hashed', async () => {
    const dipa = await signIn(phone(4), { ...untouched, notice: '2031-01-01', app: '9.0.0' });
    expect([dipa.allowed, await value(dipa.id)]).toEqual([false, false]);
    expect((await rows(dipa.id))[0]).toMatchObject({ allowed: false, source: 'sign_up', touched: false, notice_version: '2031-01-01', notice_hash: null, app_version: '9.0.0' });
    // In Me, that app cannot turn it on either; off is always taken (and here changes nothing).
    expect(code(await put(dipa.access, { allowed: true, notice: '2031-01-01' }))).toEqual([400, 'VALIDATION_FAILED']);
    expect(await ok(put(dipa.access, { allowed: false, notice: '2031-01-01' }))).toEqual({ allowed: false, firstNoteDone: false });
    expect([await value(dipa.id), await history(dipa.id)]).toEqual([false, ['sign_up:off']]);
  });

  it('6. a field that is not whole is refused before the code is checked, and spends none of its tries', async () => {
    const p = phone(6);
    await call('POST', '/v1/auth/start', { phone: p });
    const bad = { phone: p, code: CODE, termsVersion: TERMS_VERSION };
    expect(code(await call('POST', '/v1/auth/verify', { ...bad, adMeasurement: { allowed: true, touched: false, notice: AD_NOTICE_VERSION } }))).toEqual([400, 'VALIDATION_FAILED']);
    expect(code(await call('POST', '/v1/auth/verify', { ...bad, adMeasurement: { ...untouched, notice: '<b>' } }))).toEqual([400, 'VALIDATION_FAILED']);
    expect((await sql`select count(*)::int as n from identity.code_checks where phone_e164 = ${p}`)[0]!.n).toBe(0);
    expect((await sql`select count(*)::int as n from identity.doctors where phone_e164 = ${p}`)[0]!.n).toBe(0);
  });

  it('7. the session carries her choice: on a refresh, on a refresh answered twice, and on the web by cookie', async () => {
    const first = await ok(call('POST', '/v1/auth/refresh', { refreshToken: asha.refresh }));
    expect(first.adMeasurement).toEqual({ allowed: true });
    // The answer was lost and the app asks again with the spent token: the same next token, and the same choice.
    const again = await ok(call('POST', '/v1/auth/refresh', { refreshToken: asha.refresh }));
    expect([again.refreshToken, again.adMeasurement]).toEqual([first.refreshToken, { allowed: true }]);
    asha = { ...asha, access: first.accessToken as string, refresh: first.refreshToken as string };
    const web = await verify(phone(2), untouched, { web: true }); // Bina, who is off, on the web
    expect([web.status, web.json.adMeasurement]).toEqual([200, { allowed: false }]);
    const byCookie = await ok(call('POST', '/v1/auth/refresh', {}, { web: true, cookie: web.cookie }));
    expect([byCookie.refreshToken, byCookie.adMeasurement]).toEqual([undefined, { allowed: false }]);
  });

  it('8. Me shows her choice and which lede to draw; finishing her first note changes the lede', async () => {
    expect((await ok(call('GET', '/v1/me', undefined, { token: asha.access }))).adMeasurement).toEqual({ allowed: true, firstNoteDone: false });
    // She reads her first note to its last block and finishes it.
    const now = new Date().toISOString();
    await ok(call('PUT', `/v1/learning/topics/${slug}/position`, { blockId: LAST_BLOCK, at: now, sentAt: now }, { token: asha.access }));
    await ok(call('POST', `/v1/learning/topics/${slug}/complete`, {}, { token: asha.access }));
    expect((await ok(call('GET', '/v1/me', undefined, { token: asha.access }))).adMeasurement).toEqual({ allowed: true, firstNoteDone: true });
    expect((await ok(call('PATCH', '/v1/me', { displayName: 'Asha' }, { token: asha.access }))).adMeasurement).toEqual({ allowed: true, firstNoteDone: true });
  });

  it('9. in Me she turns it off with one tap, then on again: each change is one row, the same value twice is none', async () => {
    expect((await put('', { allowed: false, notice: AD_NOTICE_VERSION })).status).toBe(401);
    expect(code(await put(asha.access, { notice: AD_NOTICE_VERSION }))).toEqual([400, 'VALIDATION_FAILED']);
    expect(await ok(put(asha.access, { allowed: false, notice: AD_NOTICE_VERSION }))).toEqual({ allowed: false, firstNoteDone: true });
    expect(await ok(put(asha.access, { allowed: false, notice: AD_NOTICE_VERSION }))).toEqual({ allowed: false, firstNoteDone: true });
    expect([await value(asha.id), await history(asha.id)]).toEqual([false, ['sign_up:on', 'me:off']]);
    expect(await ok(put(asha.access, { allowed: true, notice: AD_NOTICE_VERSION, app: '1.0.1' }))).toEqual({ allowed: true, firstNoteDone: true });
    expect(await ok(put(asha.access, { allowed: true, notice: AD_NOTICE_VERSION, app: '1.0.1' }))).toEqual({ allowed: true, firstNoteDone: true });
    expect([await value(asha.id), await history(asha.id)]).toEqual([true, ['sign_up:on', 'me:off', 'me:on']]);
    const all = await rows(asha.id);
    // Me's rows name the Me screen's words; the app's version is kept when the app sends it.
    expect(all[1]).toMatchObject({ source: 'me', touched: null, notice_version: AD_NOTICE_VERSION, notice_hash: HASH.me, app_version: null, terms_version: null });
    expect(all[2]).toMatchObject({ source: 'me', notice_hash: HASH.me, app_version: '1.0.1' });
    expect((await ok(call('GET', '/v1/me', undefined, { token: asha.access }))).adMeasurement.allowed).toBe(true);
  });

  it('10. signing in again with the switch turned off turns her account off; with it on, nothing', async () => {
    const off = await signIn(phone(1), turnedOff);
    expect([off.id, off.isNew, off.allowed, await value(asha.id)]).toEqual([asha.id, false, false, false]);
    expect(await history(asha.id)).toEqual(['sign_up:on', 'me:off', 'me:on', 'sign_in:off']);
    expect((await rows(asha.id))[3]).toMatchObject({ source: 'sign_in', touched: true, notice_hash: HASH.signIn, terms_version: TERMS_VERSION });
    // Again with it off (already off: no row), then with it on (never applied).
    expect((await signIn(phone(1), turnedOff)).allowed).toBe(false);
    const on = await signIn(phone(1), untouched);
    expect([on.allowed, await value(asha.id)]).toEqual([false, false]);
    expect(await history(asha.id)).toEqual(['sign_up:on', 'me:off', 'me:on', 'sign_in:off']);
    asha = { ...asha, access: on.access };
  });

  it('11. a sign-in that turns it off and a tap in Me that turns it on, at once: the newest row is always the account’s value', async () => {
    const eva = await signIn(phone(7), untouched);
    for (let round = 0; round < 2; round++) {
      await ok(put(eva.access, { allowed: true, notice: AD_NOTICE_VERSION }));
      await call('POST', '/v1/auth/start', { phone: phone(7) });
      const [a, b] = await Promise.all([
        call('POST', '/v1/auth/verify', { phone: phone(7), code: CODE, termsVersion: TERMS_VERSION, adMeasurement: turnedOff }),
        put(eva.access, { allowed: false, notice: AD_NOTICE_VERSION }).then(() => put(eva.access, { allowed: true, notice: AD_NOTICE_VERSION })),
      ]);
      expect([a.status, b.status]).toEqual([200, 200]);
      const all = await rows(eva.id);
      expect(all.at(-1)!.allowed, `round ${round}: ${(await history(eva.id)).join(' ')}`).toBe(await value(eva.id));
      // No two rows in a row say the same thing: every row is a real change.
      for (let i = 1; i < all.length; i++) expect(all[i]!.allowed).not.toBe(all[i - 1]!.allowed);
    }
  });

  it('12. she deletes her account: the history goes with it, a token that outlived it gets no old value, and the number starts again as new', async () => {
    const dev = await signIn(phone(5), untouched);
    expect(await history(dev.id)).toEqual(['sign_up:on']);
    await ok(call('POST', '/v1/account/deletion', { requestId: randomUUID() }, { token: dev.access }));
    // While the request waits, the choice can still be read and set (nothing is sent for her either way).
    expect(await ok(put(dev.access, { allowed: false, notice: AD_NOTICE_VERSION }))).toEqual({ allowed: false, firstNoteDone: false });
    const due = (await sql`select erase_after from identity.erasures where doctor_id = ${dev.id}`)[0]!.erase_after as Date;
    await app.get(AccountDeletionService).tick(due);
    expect([await value(dev.id), await history(dev.id)]).toEqual([undefined, []]);
    expect(code(await put(dev.access, { allowed: true, notice: AD_NOTICE_VERSION }))).toEqual([410, 'ACCOUNT_DELETED']);
    expect((await sql`select count(*)::int as n from identity.ad_measurement_changes where doctor_id = ${dev.id}`)[0]!.n).toBe(0);
    // The same number signs up again: a new account, which sees the line again and starts as its switch says.
    const fresh = await signIn(phone(5), untouched);
    expect([fresh.isNew, fresh.id === dev.id, fresh.allowed, await history(fresh.id)]).toEqual([true, false, true, ['sign_up:on']]);
  });
});
