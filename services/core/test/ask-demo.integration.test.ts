import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { ASK_DEMO, routes, TERMS_VERSION, WEBSITE_KEY_HEADER } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { AI, type AiPort, type AiRequest } from '../src/modules/ai';
import { GroundingReadService } from '../src/modules/content';
import { DEMO_BURST_PER_MINUTE, DEMO_IN_FLIGHT, DEMO_MAX_OUTPUT_TOKENS, DEMO_NOTE_HOLD_MS, DEMO_PER_ADDRESS, secondsToNextIndiaDay } from '../src/modules/learning/domain/rx-demo';
import { RX_DEMO, type RxDemo } from '../src/modules/learning/repository/rx-demo';
import { AskDemoService } from '../src/modules/learning/service/ask-demo.service';
import { log } from '../src/platform/log';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000';
const run = String(Date.now()).slice(-8);
const adminPhone = `+91927${run.slice(1)}`;
const book = `demo-book-${run}`;
const A = '/v1/admin/content';
const PATH = routes.publicSite.askDemo.path;
const KEY = `site-key-${run}-0123456789abcdef0123456789`;
const NEXT_KEY = `next-key-${run}-0123456789abcdef0123456789`;
/** The day's ceiling in this suite: above an address's share, so each cap can be reached on its own. */
const PER_DAY = DEMO_PER_ADDRESS + 10;
/** Words only this suite's visitors use: no log line and no row may hold them. */
const SECRET_WORDS = `zq${run} is the rash itchy`;

/**
 * The model, faked (the database never is). It answers from the prompt it was sent, citing the selected passage's
 * own key; a test queues something else when Rx should fail or refuse.
 */
type Say = string | ((prompt: string) => Json);
let gate: Promise<void> | null = null;
/** The demo's own calls (an app's boot probes the model too: those are not the demo's). */
const asked: AiRequest[] = [];
const says: Say[] = [];
let embeds = 0;
const PROBE = 'ops.probe';
const keyFor = (prompt: string, needle: string): string => {
  for (const m of prompt.matchAll(/<passage key="(p\d+)"[^>]*>\n([\s\S]*?)\n<\/passage>/g)) if (m[2]!.includes(needle)) return m[1]!;
  throw new Error(`no passage holds "${needle}"`);
};
const answer = (over: Json): Json => ({ answerable: true, lead: '', points: [], compare: null, show: null, askNext: [], missing: '', says: '', saysPassage: null, ...over });
const good: Say = (p) =>
  answer({
    lead: 'The rash comes and goes with the fever.',
    points: [{ text: 'It fades as the fever falls, so a morning round can miss it.', passage: keyFor(p, 'salmon-pink'), quote: 'fades as it falls', label: 'When the rash shows' }],
    askNext: ['What about ferritin?'],
  });
const usage = { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 };
const fakeAi: AiPort = {
  embed: async (r) => {
    if (r.purpose !== PROBE) embeds += 1;
    return { ok: true, vectors: r.texts.map(() => Array.from({ length: 768 }, () => 0.1)), model: 'gemini-embedding-001' };
  },
  generate: async (r) => {
    if (r.purpose === PROBE) return { ok: true, text: 'ok', model: 'fake', usage };
    asked.push(r);
    const say = says.shift() ?? good;
    await gate;
    return typeof say === 'string' ? { ok: false, code: say as 'AI_TIMEOUT' } : { ok: true, text: JSON.stringify(say(r.prompt)), model: 'fake', usage };
  },
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let n = 0;
/** A new visitor id and a new public address each time, unless given. */
const visitor = () => `v-${run}-${String(++n).padStart(6, '0')}`;
const address = () => `49.${(++n >> 8) % 250}.${n % 250}.${1 + (Number(run) % 200)}`;
/** 10:00 in India on the suite's own days, far from today, so each story counts on a day nothing else touched. */
const day = (d: number, plusMs = 0) => new Date(Date.UTC(2031, 5, d, 4, 30) + plusMs);
const iso = (d: number) => `2031-06-${String(d).padStart(2, '0')}`;
const demo = () => app.get(AskDemoService);
const ask = (at: Date, over: Json = {}) => demo().ask({ question: SECRET_WORDS, visitor: visitor(), ip: address(), ...over }, at);
/** What a refused call was told: the error's code and details. */
const refused = async (p: Promise<unknown>): Promise<Json> => {
  const e = (await p.then(() => null, (x: unknown) => x)) as Json | null;
  expect(e, 'the call was answered').not.toBeNull();
  return { code: e!.code, ...e!.details };
};
const counts = async (d: string) => {
  const rows = await sql`select kind, count, key from learning.rx_demo_counts where day = ${d}`;
  const sum = (kind: string) => rows.filter((r) => r.kind === kind).reduce((a, r) => a + (r.count as number), 0);
  return { visitor: sum('visitor'), address: sum('address'), all: sum('all'), rows };
};

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, headers: Record<string, string> = {}) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers });
  return { status: res.statusCode, json: res.json() as Json, headers: res.headers };
};
const post = (body: Json, key: string | null = KEY) => call('POST', PATH, body, key === null ? {} : { [WEBSITE_KEY_HEADER]: key });
const bearer = () => ({ authorization: `Bearer ${admin}` });
const publish = async (edit: (d: Json) => void = () => undefined) => {
  const d = withoutPictures(pack(ASK_DEMO.topic));
  d.topic.book = book;
  d.topic.chapter = 900;
  d.drafting.draftedAt = new Date().toISOString();
  edit(d);
  const imported = await call('POST', `${A}/import`, d, bearer());
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, bearer())).status).toBe(200);
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // The demo's counts are this suite's alone: start from none, today's included (the routes count on the real day).
  await sql`delete from learning.rx_demo_counts`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone], WEBSITE_API_KEY: [KEY, NEXT_KEY], ASK_DEMO_PER_DAY: PER_DAY }, [{ token: AI, value: fakeAi }]);
  await call('POST', '/v1/auth/start', { phone: adminPhone });
  admin = (await call('POST', '/v1/auth/verify', { phone: adminPhone, code: CODE, termsVersion: TERMS_VERSION })).json.accessToken as string;
  await call('PATCH', '/v1/me', { displayName: 'Demo Admin' }, bearer());
  await call('PUT', `${A}/books/${book}`, { title: 'Demo fixture book', edition: '1e', shortLabel: 'DM1', specialtyId: 'general-medicine' }, bearer());
  expect((await call('PUT', `${A}/books/${book}/chapters/900`, { title: 'Fever', pages: { from: 100, to: 200 }, part: null }, bearer())).status).toBe(200);
  await publish();
});
afterEach(() => {
  gate = null;
  says.length = 0;
  vi.restoreAllMocks();
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a visitor on the website asks Rx about the sample line', () => {
  it('the site, with its key, gets an answer from that note alone: one model call, no marks, nothing typed kept', async () => {
    const logged = (['info', 'warn', 'error'] as const).map((l) => vi.spyOn(log, l));
    const [who, where] = [visitor(), address()];
    const before = asked.length;
    const r = await post({ question: SECRET_WORDS, visitor: who, ip: where });
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.headers['cache-control']).toBe('no-store');
    expect(r.json).toMatchObject({ state: 'answer', notInNote: null, left: ASK_DEMO.perVisitor - 1 });
    expect(r.json.answer).toMatchObject({ lead: 'The rash comes and goes with the fever.', marks: [], askNext: ['What about ferritin?'] });
    expect(r.json.answer.parts).toEqual([{ type: 'point', text: 'It fades as the fever falls, so a morning round can miss it.', mark: null }]);
    expect(r.json.answer.sources).toEqual([{ topic: { slug: ASK_DEMO.topic, title: 'Fever of unknown origin' }, label: 'The four causes', block: ASK_DEMO.block }]);
    // One model call, named so its cost can be told from doctors' asks; no search, so nothing was embedded.
    expect(asked.slice(before).map((a) => [a.purpose, a.maxOutputTokens])).toEqual([['ask.demo', DEMO_MAX_OUTPUT_TOKENS]]);
    expect(embeds).toBe(0);
    const prompt = asked.at(-1)!.prompt;
    expect(prompt).toContain(JSON.stringify(ASK_DEMO.selected));
    expect([...prompt.matchAll(/<passage key="p\d+" note="([^"]*)"/g)].map((m) => m[1])).toSatisfy((notes: string[]) => notes.length > 3 && notes.every((t) => t === 'Fever of unknown origin'));
    expect(prompt.match(/<passage [^>]*selected="true"/g)).toHaveLength(1);
    // Kept: three counts for the India day, under hashes. Not the question, the visitor's id or the address, anywhere.
    const rows = await sql`select day::text as day, kind, key, count from learning.rx_demo_counts`;
    expect(rows.map((x) => `${x.kind}:${x.count}`).sort()).toEqual(['address:1', 'all:1', 'visitor:1']);
    expect(new Set(rows.map((x) => x.day)).size).toBe(1);
    for (const x of rows) expect(x.key).toMatch(x.kind === 'all' ? /^$/ : /^[0-9a-f]{64}$/);
    const said = JSON.stringify(logged.flatMap((l) => l.mock.calls));
    expect(said).toContain('ASK_DEMO_ANSWERED');
    for (const secret of [SECRET_WORDS, who, where]) expect(said).not.toContain(secret);
    // The second accepted key works too (a key is changed without an outage), and the same visitor is one behind.
    expect((await post({ question: 'And the ferritin?', visitor: who, ip: where }, NEXT_KEY)).json).toMatchObject({ state: 'answer', left: ASK_DEMO.perVisitor - 2 });
    // The third is the last; the fourth is told so, with when to come back, and is never cached.
    expect((await post({ question: 'And the joints?', visitor: who, ip: where })).json.left).toBe(0);
    const fourth = await post({ question: 'One more?', visitor: who, ip: where });
    expect([fourth.status, fourth.json.error]).toEqual([429, expect.objectContaining({ code: 'DEMO_LIMIT', cap: 'visitor', left: 0 })]);
    expect([fourth.headers['retry-after'], fourth.headers['cache-control']]).toEqual([String(fourth.json.error.retryAfterSeconds), 'no-store']);
    expect(fourth.json.error.retryAfterSeconds).toBeGreaterThan(0);
    expect(fourth.json.error.retryAfterSeconds).toBeLessThanOrEqual(86_400);
  });

  it('nobody else gets in: no key and a wrong key are refused before anything is read or counted, and with no key set the route is off', async () => {
    const before = asked.length;
    const read = vi.spyOn(app.get(GroundingReadService), 'open');
    const had = (await sql`select coalesce(sum(count), 0)::int as n from learning.rx_demo_counts`)[0]!.n;
    const body = { question: SECRET_WORDS, visitor: visitor(), ip: address() };
    for (const key of [null, '', 'x'.repeat(40), KEY.slice(0, -1), `${KEY}0`]) {
      const r = await post(body, key);
      expect([r.status, r.json.error.code], String(key)).toEqual([401, 'UNAUTHENTICATED']);
      expect(r.headers['cache-control']).toBe('no-store');
    }
    // The key is asked for before the body is looked at: a stranger learns nothing about what the route takes.
    expect((await post({ nonsense: true }, 'x'.repeat(40))).json.error.code).toBe('UNAUTHENTICATED');
    expect(read).not.toHaveBeenCalled();
    expect((await sql`select coalesce(sum(count), 0)::int as n from learning.rx_demo_counts`)[0]!.n).toBe(had);
    const off = await buildTestApp({ DATABASE_URL: url }, [{ token: AI, value: fakeAi }]);
    try {
      for (const key of [KEY, null]) {
        const res = await off.getHttpAdapter().getInstance().inject({ method: 'POST', url: PATH, payload: body, headers: key ? { [WEBSITE_KEY_HEADER]: key } : {} });
        expect([res.statusCode, (res.json() as Json).error.code]).toEqual([503, 'DEPENDENCY_UNAVAILABLE']);
      }
    } finally {
      await off.close();
    }
    expect(asked.length).toBe(before);
  });

  it('a body the site should not send is refused, and costs nothing', async () => {
    const [before, had] = [asked.length, (await sql`select coalesce(sum(count), 0)::int as n from learning.rx_demo_counts`)[0]!.n];
    const ok = { question: 'Is the rash itchy?', visitor: visitor(), ip: address() };
    for (const bad of [{ ...ok, question: 'x' }, { ...ok, question: 'y'.repeat(301) }, { ...ok, visitor: 'short' }, { ...ok, visitor: 'has spaces in it, 16+' }, { ...ok, ip: 'not-an-address' }, { ...ok, topic: 'another-note' }, { ...ok, anchor: { block: 'b-other' } }]) {
      const r = await post(bad);
      expect([r.status, r.json.error.code], JSON.stringify(bad)).toEqual([400, 'VALIDATION_FAILED']);
    }
    // No address, no call: the site did not know where the visitor came from.
    const none = await post({ question: ok.question, visitor: ok.visitor });
    expect([none.status, none.json.error]).toEqual([429, expect.objectContaining({ code: 'DEMO_LIMIT', cap: 'shared', left: 0, retryAfterSeconds: expect.any(Number) })]);
    expect(none.headers['retry-after']).toBe(String(none.json.error.retryAfterSeconds));
    expect(asked.length).toBe(before);
    expect((await sql`select coalesce(sum(count), 0)::int as n from learning.rx_demo_counts`)[0]!.n).toBe(had);
  });
});

describe('the shares of a day', () => {
  it('a visitor gets 3 a day, however fast they ask, and is told when the day turns; an IPv6 visitor is counted by the /48', async () => {
    const [who, where, at] = [visitor(), '2401:4900:1c2a:7f3e::9', day(1)];
    const later = day(1, 61_000);
    // Ten at once, all held at the model: an address's burst lets six by, and one process lets three be in flight.
    let open!: () => void;
    gate = new Promise<void>((r) => (open = r));
    const before = asked.length;
    const ten = Array.from({ length: 10 }, (_, i) => demo().ask({ question: `Question ${i}?`, visitor: who, ip: where }, at).then((r) => r.left, (e: Json) => e.code as string));
    await vi.waitFor(() => expect(asked.length - before).toBe(DEMO_IN_FLIGHT));
    open();
    const ends = await Promise.all(ten);
    expect(ends.filter((e) => typeof e === 'number').sort()).toEqual([0, 1, 2]);
    expect(ends.filter((e) => e === 'DEPENDENCY_UNAVAILABLE')).toHaveLength(DEMO_BURST_PER_MINUTE - DEMO_IN_FLIGHT);
    expect(ends.filter((e) => e === 'RATE_LIMITED')).toHaveLength(10 - DEMO_BURST_PER_MINUTE);
    expect(asked.length - before).toBe(3);
    // The fourth is refused without a model call, from another /64 of the same site too; another visitor there is not.
    expect(await refused(demo().ask({ question: 'One more?', visitor: who, ip: '2401:4900:1c2a:1::1' }, later))).toEqual({ code: 'DEMO_LIMIT', cap: 'visitor', left: 0, retryAfterSeconds: 14 * 3600 - 61 });
    expect(secondsToNextIndiaDay(at)).toBe(14 * 3600);
    expect(asked.length - before).toBe(3);
    expect((await demo().ask({ question: 'And me?', visitor: visitor(), ip: '2401:4900:1c2a:2::1' }, later)).left).toBe(2);
    expect(await counts(iso(1))).toMatchObject({ visitor: 4, address: 4, all: 4 });
    expect((await counts(iso(1))).rows.filter((r) => r.kind === 'address')).toHaveLength(1);
    // The next India day is a new day, and its keys are new: yesterday's rows cannot be matched to today's.
    expect((await demo().ask({ question: 'Tomorrow?', visitor: who, ip: where }, day(2))).left).toBe(2);
    const keysOf = async (d: string) => (await counts(d)).rows.filter((r) => r.kind !== 'all').map((r) => r.key as string);
    const [one, two] = [await keysOf(iso(1)), await keysOf(iso(2))];
    expect(two.some((k) => one.includes(k))).toBe(false);
  });

  it('sent at once, the counts are exact: 10 calls for one visitor take 3, and a refused call costs nobody anything', async () => {
    const repo = app.get<RxDemo>(RX_DEMO);
    const caps = { visitor: 3, address: 30, all: 500 };
    const keys = { visitor: `one-${run}`, address: `house-${run}` };
    const ten = await Promise.all(Array.from({ length: 10 }, () => repo.take(iso(3), keys, caps)));
    expect(ten.filter((t) => t.ok).map((t) => t.visitor).sort()).toEqual([1, 2, 3]);
    expect(ten.filter((t) => !t.ok)).toEqual(Array.from({ length: 7 }, () => ({ ok: false, cap: 'visitor', visitor: 3 })));
    expect(await counts(iso(3))).toMatchObject({ visitor: 3, address: 3, all: 3 });
    // Forty visitors behind one address at once: 27 more get in, and those refused keep their own count at 0.
    const forty = await Promise.all(Array.from({ length: 40 }, (_, i) => repo.take(iso(3), { visitor: `v${i}-${run}`, address: keys.address }, caps)));
    expect(forty.filter((t) => t.ok)).toHaveLength(27);
    expect(forty.filter((t) => !t.ok)).toEqual(Array.from({ length: 13 }, () => ({ ok: false, cap: 'address', visitor: 0 })));
    expect(await counts(iso(3))).toMatchObject({ visitor: 30, address: 30, all: 30 });
    // The day's own cap, reached by calls at once from everywhere; a cap of 0 lets nothing in.
    const day4 = await Promise.all(Array.from({ length: 12 }, (_, i) => repo.take(iso(4), { visitor: `w${i}-${run}`, address: `a${i}-${run}` }, { ...caps, all: 5 })));
    expect(day4.filter((t) => t.ok).map((t) => (t as { all: number }).all).sort()).toEqual([1, 2, 3, 4, 5]);
    expect(day4.filter((t) => !t.ok)).toEqual(Array.from({ length: 7 }, () => ({ ok: false, cap: 'all', visitor: 0 })));
    expect(await counts(iso(4))).toMatchObject({ visitor: 5, address: 5, all: 5 });
    expect(await repo.take(iso(4), { visitor: `z-${run}`, address: `z-${run}` }, { ...caps, all: 0 })).toEqual({ ok: false, cap: 'all', visitor: 0 });
  });

  it('an address gets 30 a day across its visitors and at most 6 a minute; past either, nothing is spent', async () => {
    const where = address();
    const warned = vi.spyOn(log, 'warn');
    let ms = 0;
    for (let i = 0; i < DEMO_BURST_PER_MINUTE; i++) expect((await ask(day(5, (ms += 1000)), { ip: where })).left).toBe(2);
    const before = asked.length;
    expect(await refused(ask(day(5, (ms += 1000)), { ip: where }))).toEqual({ code: 'RATE_LIMITED', retryAfterSeconds: 60 });
    expect(await counts(iso(5))).toMatchObject({ visitor: 6, address: 6, all: 6 });
    ms += 61_000;
    for (let i = DEMO_BURST_PER_MINUTE; i < DEMO_PER_ADDRESS; i++) await ask(day(5, (ms += 11_000)), { ip: where });
    const late = visitor();
    expect(await refused(ask(day(5, (ms += 61_000)), { ip: where, visitor: late }))).toEqual({ code: 'DEMO_LIMIT', cap: 'shared', left: 3, retryAfterSeconds: secondsToNextIndiaDay(day(5, ms)) });
    expect(asked.length - before).toBe(DEMO_PER_ADDRESS - DEMO_BURST_PER_MINUTE);
    // That visitor, from another address, still has all three; then the day itself runs out, for everyone.
    expect((await ask(day(5, ms), { visitor: late })).left).toBe(2);
    for (let i = DEMO_PER_ADDRESS + 1; i < PER_DAY; i++) await ask(day(5, ms));
    expect(await counts(iso(5))).toMatchObject({ visitor: PER_DAY, all: PER_DAY });
    const spent = asked.length;
    expect(await refused(ask(day(5, ms), { visitor: late }))).toEqual({ code: 'DEMO_LIMIT', cap: 'shared', left: 2, retryAfterSeconds: secondsToNextIndiaDay(day(5, ms)) });
    expect(await refused(ask(day(5, ms)))).toMatchObject({ code: 'DEMO_LIMIT', cap: 'shared', left: 3 });
    expect(asked.length).toBe(spent);
    expect(await counts(iso(5))).toMatchObject({ visitor: PER_DAY, all: PER_DAY });
    // The log said so twice in the day: at four fifths, and when it was all used.
    expect(warned.mock.calls.filter((c) => c[0] === 'ASK_DEMO_LIMIT').map((c) => (c[2] as Json).used)).toEqual([Math.ceil(PER_DAY * 0.8), PER_DAY]);
    expect((await ask(day(6), { visitor: late })).left).toBe(2);
  });
});

describe('when Rx cannot answer', () => {
  it('a failed call is paid for by the day and the address, never by the visitor: theirs is given back on the day it was taken', async () => {
    const logged = (['info', 'warn', 'error'] as const).map((l) => vi.spyOn(log, l));
    const [who, where] = [visitor(), address()];
    const lastSecond = new Date(Date.UTC(2031, 5, 7, 18, 29, 59, 900)); // 23:59:59.9 in India on the 7th
    says.push('AI_TIMEOUT');
    expect(await refused(demo().ask({ question: 'Slow?', visitor: who, ip: where }, lastSecond))).toEqual({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(await counts(iso(7))).toMatchObject({ visitor: 0, address: 1, all: 1 });
    expect((await counts(iso(8))).rows).toEqual([]);
    // The model's own code throwing is the same failure, and the visitor's count never goes below 0.
    says.push(() => {
      throw new Error('boom');
    });
    expect(await refused(demo().ask({ question: 'Broken?', visitor: who, ip: where }, lastSecond))).toEqual({ code: 'DEPENDENCY_UNAVAILABLE' });
    await app.get<RxDemo>(RX_DEMO).giveBack(iso(7), (await counts(iso(7))).rows.find((r) => r.kind === 'visitor')!.key as string);
    expect(await counts(iso(7))).toMatchObject({ visitor: 0, address: 2, all: 2 });
    // So the visitor still has all three; what the note does not answer, and an answer Rx cannot stand behind, count.
    says.push(() => answer({ answerable: false, missing: 'The note does not give a dose for that.', says: 'Ferritin is often in the thousands.', saysPassage: null }));
    const missing = await demo().ask({ question: 'What dose?', visitor: who, ip: where }, lastSecond);
    expect(missing).toEqual({ state: 'notInNote', answer: null, notInNote: { missing: 'The note does not give a dose for that.', says: null, sources: [] }, left: 2 });
    says.push(() => answer({ lead: 'It lasts 40 days.', points: [] }));
    const guess = await demo().ask({ question: 'How long?', visitor: who, ip: where }, lastSecond);
    expect(guess).toEqual({ state: 'notInNote', answer: null, notInNote: { missing: "I can't answer that from this note without guessing.", says: null, sources: [] }, left: 1 });
    expect(await counts(iso(7))).toMatchObject({ visitor: 2, address: 4, all: 4 });
    // A reply that cannot be sent as the contract has it is a failure too: paid for, and the visitor keeps theirs.
    vi.spyOn(demo() as unknown as { shape: () => null }, 'shape').mockReturnValueOnce(null);
    expect(await refused(demo().ask({ question: 'Unsendable?', visitor: who, ip: where }, lastSecond))).toEqual({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(await counts(iso(7))).toMatchObject({ visitor: 2, address: 5, all: 5 });
    // Nothing of the visitor is in a log line on these paths either.
    const said = JSON.stringify(logged.flatMap((l) => l.mock.calls));
    expect(said.match(/ASK_DEMO_FAILED/g)).toHaveLength(3);
    for (const secret of ['Slow?', 'Broken?', 'What dose?', who, where]) expect(said).not.toContain(secret);
  });

  it('while the note cannot be read at all, or is withdrawn, nothing is answered and nobody is charged', async () => {
    const errors = vi.spyOn(log, 'error');
    const before = asked.length;
    const open = vi.spyOn(app.get(GroundingReadService), 'open').mockRejectedValueOnce(new Error('the database is away'));
    expect(await refused(ask(day(14)))).toEqual({ code: 'DEPENDENCY_UNAVAILABLE' });
    // A failed read is not held: the next question reads again, and is answered.
    expect((await ask(day(14, 1_000))).left).toBe(2);
    expect(open).toHaveBeenCalledTimes(2);
    expect((await call('POST', `${A}/topics/${ASK_DEMO.topic}/withdraw`, { reason: 'Checking the demo.' }, bearer())).status).toBe(200);
    expect(await refused(ask(day(14, DEMO_NOTE_HOLD_MS + 1_000)))).toEqual({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(errors.mock.calls.filter((c) => c[0] === 'ASK_DEMO_NOTE')).toHaveLength(2);
    expect(await counts(iso(14))).toMatchObject({ visitor: 1, address: 1, all: 1 });
    expect(asked.length - before).toBe(1);
    await publish();
    expect((await ask(day(14, 2 * DEMO_NOTE_HOLD_MS + 1_000))).left).toBe(2);
  });

  it('while the note no longer reads as the site shows it, nothing is answered and nobody is charged', async () => {
    const errors = vi.spyOn(log, 'error');
    const [before, t] = [asked.length, day(9).getTime()];
    const at = (ms: number) => new Date(t + ms);
    const stills = (d: Json) => d.blocks.find((b: Json) => b.id === ASK_DEMO.block) as Json;
    const reworded = (d: Json) => (stills(d).content[2].text = stills(d).content[2].text.replace('trunk and limbs', 'trunk and the limbs'));
    expect((await ask(at(0))).left).toBe(2);
    // The note is read once a minute: for the rest of that minute the reading already held answers.
    await publish(reworded);
    expect((await ask(at(5_000))).left).toBe(2);
    expect(await refused(ask(at(DEMO_NOTE_HOLD_MS)))).toEqual({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(await refused(ask(at(DEMO_NOTE_HOLD_MS + 5_000)))).toEqual({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(errors.mock.calls.filter((c) => c[0] === 'ASK_DEMO_NOTE')).toHaveLength(1);
    expect(await counts(iso(9))).toMatchObject({ visitor: 2, address: 2, all: 2 });
    expect(asked.length - before).toBe(2);
    // Put right, it answers again once that minute is over.
    await publish();
    expect(await refused(ask(at(2 * DEMO_NOTE_HOLD_MS - 1)))).toEqual({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect((await ask(at(2 * DEMO_NOTE_HOLD_MS))).left).toBe(2);
  });
});

describe('what is kept', () => {
  it("a day's counts are gone within the hour after that day ends in India, and today's stay", async () => {
    for (const d of [21, 22, 23]) await ask(day(d));
    expect(await demo().purge(day(23))).toBeGreaterThanOrEqual(6);
    expect((await sql`select distinct day::text as day from learning.rx_demo_counts order by 1`).map((r) => r.day)).toEqual([iso(23)]);
    expect(await demo().purge(new Date(Date.UTC(2031, 5, 23, 18, 29, 59)))).toBe(0); // 23:59:59 in India: still the 23rd
    expect((await counts(iso(23))).all).toBe(1);
    expect(await demo().purge(new Date(Date.UTC(2031, 5, 23, 18, 30)))).toBe(3); // midnight: the 23rd goes
    // A count given back after its day was purged changes nothing and does not fail.
    await app.get<RxDemo>(RX_DEMO).giveBack(iso(23), 'gone');
    expect((await sql`select count(*)::int as n from learning.rx_demo_counts`)[0]!.n).toBe(0);
  });
});
