import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AI, type AiPort } from '../src/modules/ai';
import { SEARCH_INDEX, type SearchIndex } from '../src/modules/content/repository/search-index';
import { INDEX_TICK_MS, SearchIndexer } from '../src/modules/content/service/search-indexer.service';
import { AskRxService } from '../src/modules/learning/service/ask-rx.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres with pgvector (CLAUDE.md §5, ADR-0014). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
const CODE = '000000';
const run = String(Date.now()).slice(-8);
/** A word no other test file writes, so a shared database's other notes never answer these searches. */
const token = `zd${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `depth-med-${run}`;
const slug = `depth-topic-${run}`;
const DEEP = 'b-mnemonic';
/**
 * The fixture note serves residents and pg aspirants. Its mnemonic is for pg only, and so is a sub-heading put before
 * it here. A doctor in practice is served by neither: the reader shows them the whole note.
 */
const doc = (edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, book, title: `Depth ${token} note` });
  const at = d.blocks.findIndex((b: Json) => b.id === DEEP);
  d.blocks[at].expansion = `Write, Read, Check ${token} deeply`;
  d.blocks.find((x: Json) => x.id === 'b-pearl').content = `Blood cultures ${token} come first for everyone.`;
  d.blocks.splice(at, 0, { type: 'heading', id: 'h-deep', level: 2, text: `Deeper ${token} detail`, segments: ['pg'] });
  edit(d);
  return d;
};

/** The vendors, faked (the database never is). One phrase is given the mnemonic's own vector, so the meaning leg is seen too. */
let deepText = '';
const vectorOf = (text: string) => {
  const v = Array.from({ length: 768 }, () => 0);
  for (const w of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) v[[...w].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 768, 7)]! += 1;
  v[767] = (v[767] ?? 0) + 0.001;
  return v;
};
const far = Array.from({ length: 768 }, (_, i) => (i === 766 ? 1 : 0));
const usage = { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 };
const fakeAi: AiPort = {
  embed: async (r) => {
    for (const t of r.texts) if (r.task === 'document' && t.includes(`Check ${token} deeply`)) deepText = t;
    return { ok: true, vectors: r.texts.map((t) => (r.task === 'document' ? vectorOf(t) : t === 'pinkish eruption' ? vectorOf(deepText) : far)), model: 'gemini-embedding-001' };
  },
  generate: async (r) =>
    r.purpose === 'ask.openers'
      ? { ok: true, text: JSON.stringify({ questions: ['Why this order?', 'What if a step is skipped?'] }), model: 'fake', usage }
      : { ok: true, text: JSON.stringify({ answerable: false, lead: '', points: [], compare: null, show: null, askNext: [], missing: 'The note does not say.', says: '', saysPassage: null }), model: 'fake', usage },
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
const doctors = { resident: '', pg: '', practice: '' };
let clock = Date.now();

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body: unknown, tok: string) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const A = '/v1/admin/content';
const publish = async (d: Json) => {
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.' }, admin);
  expect(p.status, JSON.stringify(p.json)).toBe(200);
};
const tick = () => app.get(SearchIndexer).tick(new Date((clock += INDEX_TICK_MS)));
const settle = async () => {
  for (let i = 0; i < 100; i++) {
    const t = await tick();
    if (!t.backfilled && !t.embedded && !t.failed && !t.depths && t.skipped === null) break;
  }
};
/** The blocks a search of the notes finds for this doctor, in this note. */
const notes = async (q: string, tok: string) => {
  const r = await call('POST', routes.search.search.path, { q, scope: 'notes' }, tok);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return (r.json.notes.items as Json[]).filter((n) => n.topic.slug === slug).map((n) => n.anchor.block as string);
};
const headings = async (tok: string) => ((await call('POST', routes.search.quick.path, { q: `deeper ${token}` }, tok)).json.sections as Json[]).map((s) => s.anchor);
const saved = async (tok: string) => {
  const r = await call('POST', routes.search.search.path, { q: `${token} deeply`, scope: 'saved' }, tok);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return (r.json.saved.items as Json[]).map((h) => h.anchor?.block);
};
const R = routes.rxAsk;
const onDeep = { topic: slug, anchor: { block: DEEP } };
const status = async () => (await call('GET', `${routes.search.indexStatus.path}?topic=${slug}`, undefined, admin)).json;
/** This note's index rows: how many there are, and how many do not know its segments. */
const rows = async () => (await sql`select count(*)::int as n, count(*) filter (where p.topic_segments is null)::int as unknown, count(distinct p.kind)::int as kinds, count(*) filter (where p.topic_segments = '{resident,pg}')::int as known from content.search_passages p join content.topics t on t.id = p.topic_id and t.live_version_id = p.version_id where t.slug = ${slug}`)[0] as { n: number; unknown: number; kinds: number; known: number };

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ STAGES_OPEN: ['mbbs', 'pg', 'resident', 'practice'], DATABASE_URL: url, ADMIN_PHONES: [`+91936${run.slice(1)}`] }, [{ token: AI, value: fakeAi }]);
  admin = await signIn(`+91936${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Depth Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Depth Textbook', edition: '1e', shortLabel: 'DP1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Depths', pages: { from: 1, to: 50 } }, admin);
  await publish(doc());
  const targetDate = new Date(Date.now() + 200 * 86_400_000).toISOString().slice(0, 10);
  const medicine = { specialtyId: 'general-medicine' };
  const profiles = { resident: { segment: 'resident', residencyYear: 1, examId: 'exit-exam', ...medicine }, pg: { segment: 'pg', examId: 'ini-cet' }, practice: { segment: 'practice', examId: 'usmle-step3', ...medicine } } as const;
  for (const [who, profile, phone] of [['resident', profiles.resident, '937'], ['pg', profiles.pg, '938'], ['practice', profiles.practice, '939']] as const) {
    doctors[who] = await signIn(`+91${phone}${run.slice(1)}`);
    const prof = await call('PUT', '/v1/path/profile', { ...profile, targetDate, dailyMinutes: 30, complete: true }, doctors[who]);
    expect(prof.status, JSON.stringify(prof.json)).toBe(200);
  }
  await settle();
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('one depth rule: Search and Ask Rx show a doctor what the reader shows them', () => {
  it('1. search by words: a block for another depth is hidden from a doctor the note serves, and shown to one it does not serve', async () => {
    expect(await notes(`${token} deeply`, doctors.pg)).toContain(DEEP);
    expect(await notes(`${token} deeply`, doctors.resident)).not.toContain(DEEP);
    expect(await notes(`${token} deeply`, doctors.practice)).toContain(DEEP);
    // What every depth reads is found by all three.
    for (const tok of Object.values(doctors)) expect(await notes(`${token} everyone`, tok)).toEqual(['b-pearl']);
  });

  it('2. the same by meaning, in the headings found while typing, and inside what the doctor saved', async () => {
    expect(await notes('pinkish eruption', doctors.practice)).toContain(DEEP);
    expect(await notes('pinkish eruption', doctors.resident)).not.toContain(DEEP);
    expect(await headings(doctors.practice)).toEqual(['h-deep']);
    expect(await headings(doctors.pg)).toEqual(['h-deep']);
    expect(await headings(doctors.resident)).toEqual([]);
    for (const tok of [doctors.practice, doctors.resident]) expect((await call('PUT', routes.saved.save.path.replace(':id', randomUUID()), { topic: slug, kind: 'section', block: DEEP }, tok)).status).toBe(200);
    expect(await saved(doctors.practice)).toEqual([DEEP]);
    expect(await saved(doctors.resident)).toEqual([]);
  });

  it('3. Ask Rx on a line the reader shows: answered for the doctor the note does not serve, still refused at a depth it hides the line from', async () => {
    const offered = await call('POST', R.openers.path, onDeep, doctors.practice);
    expect(offered.status, JSON.stringify(offered.json)).toBe(200);
    expect(offered.json.suggestions).toHaveLength(2);
    const asked = await call('POST', R.ask.path, { askId: randomUUID(), ...onDeep, question: 'Why in this order?' }, doctors.practice);
    expect(asked.status, JSON.stringify(asked.json)).toBe(200);
    await app.get(AskRxService).idle();
    expect((await call('POST', R.openers.path, onDeep, doctors.pg)).status).toBe(200);
    expect((await call('POST', R.openers.path, onDeep, doctors.resident)).json.error.code).toBe('NOT_FOUND');
    expect((await call('POST', R.ask.path, { askId: randomUUID(), ...onDeep, question: 'Why in this order?' }, doctors.resident)).json.error.code).toBe('NOT_FOUND');
  });

  it('4. rows written before a note’s segments were recorded keep the older rule until one tick fills them, every kind of row, once', async () => {
    const before = await rows();
    expect(before).toMatchObject({ unknown: 0, kinds: 2, known: before.n });
    expect((await status()).segmentless).toBe(0);
    // As an older build wrote them. Their sections are already there: the fill does not lean on the sections' fill.
    await sql`update content.search_passages set topic_segments = null where topic_id = (select id from content.topics where slug = ${slug})`;
    expect((await status()).segmentless).toBe(before.n);
    expect(await notes(`${token} deeply`, doctors.practice)).not.toContain(DEEP);
    expect(await notes(`${token} deeply`, doctors.pg)).toContain(DEEP);
    expect((await tick()).depths).toBeGreaterThanOrEqual(before.n);
    expect(await rows()).toEqual(before);
    expect((await status()).segmentless).toBe(0);
    // Filled once: the tick's own search for versions to fill no longer finds this note (it would come back every minute).
    expect((await app.get<SearchIndex>(SEARCH_INDEX).segmentless(10_000)).map((v) => v.slug)).not.toContain(slug);
    expect(await notes(`${token} deeply`, doctors.practice)).toContain(DEEP);
    expect(await notes(`${token} deeply`, doctors.resident)).not.toContain(DEEP);
  });

  it('5. a republish writes them with the new version; a note that comes to serve the doctor’s segment hides the block again', async () => {
    await publish(doc((d) => d.topic.segments.push({ segment: 'practice', minutes: 5 })));
    const now = await sql`select distinct p.topic_segments as s from content.search_passages p join content.topics t on t.id = p.topic_id and t.live_version_id = p.version_id where t.slug = ${slug}`;
    expect(now.map((r) => r.s)).toEqual([['resident', 'pg', 'practice']]);
    expect(await notes(`${token} deeply`, doctors.practice)).not.toContain(DEEP);
    expect((await call('POST', R.openers.path, onDeep, doctors.practice)).json.error.code).toBe('NOT_FOUND');
    expect(await notes(`${token} deeply`, doctors.pg)).toContain(DEEP);
  });

  it('6. a finished note makes cards only from what the reader showed: no card from the block kept for another depth (R1-53)', async () => {
    await publish(doc()); // serves residents and pg again; the mnemonic, and the card written from it, are for pg
    const made = async (who: keyof typeof doctors) => {
      const L = `/v1/learning/topics/${slug}`;
      const at = new Date().toISOString();
      expect((await call('PUT', `${L}/position`, { blockId: 'b-algorithm', at, sentAt: at }, doctors[who])).status).toBe(200);
      expect((await call('POST', `${L}/complete`, {}, doctors[who])).status).toBe(200);
      const id = (await call('GET', '/v1/me', undefined, doctors[who])).json.id as string;
      return (await sql`select source_kind || ':' || source_id as s from learning.cards where doctor_id = ${id} and topic_slug = ${slug} order by created_at`).map((r) => r.s as string);
    };
    expect(await made('resident')).toEqual(['card:c-pearl', 'block:b-trap']);
    expect(await made('pg')).toEqual(['card:c-pearl', 'card:c-mnemonic', 'block:b-trap']);
    // A doctor the note does not serve read every block, so every card is theirs.
    expect(await made('practice')).toEqual(['card:c-pearl', 'card:c-mnemonic', 'block:b-trap']);
  });

  it('7. recall shows a card as her reader shows the note: the heading she sees, and a card her depth now hides keeps the faces it was made with (R1-103)', async () => {
    // A pearl for everyone under the heading kept for pg; the note comes to serve doctors in practice, whose reader then hides the mnemonic.
    await publish(doc((d) => (d.topic.segments.push({ segment: 'practice', minutes: 5 }), d.blocks.splice(d.blocks.findIndex((b: Json) => b.id === 'b-case'), 0, { type: 'pearl', id: 'b-late', content: `A late ${token} pearl.` }))));
    const L = `/v1/learning/topics/${slug}`;
    const front = (c: Json | undefined) => (c?.front as Json[] | undefined)?.map((x) => x.text).join('');
    const recalled = async (who: keyof typeof doctors) => {
      expect((await call('POST', `${L}/complete`, {}, doctors[who])).status).toBe(200);
      const id = (await call('GET', '/v1/me', undefined, doctors[who])).json.id as string;
      await sql`update learning.cards set due_on = due_on - 1 where doctor_id = ${id}`; // tomorrow's recall, today
      const r = await call('GET', '/v1/recall/today', undefined, doctors[who]);
      expect(r.status, JSON.stringify(r.json)).toBe(200);
      return Object.fromEntries((r.json.cards as Json[]).map((c) => [`${c.source.kind}:${c.source.id}`, c])) as Record<string, Json>;
    };
    const [resident, pg, practice] = [await recalled('resident'), await recalled('pg'), await recalled('practice')];
    // The same pearl: a pg aspirant reads it under the heading kept for them, a resident under the heading her reader shows above it.
    expect(front(pg['block:b-late'])).toBe(`Pearl · Deeper ${token} detail`);
    expect(front(resident['block:b-late'])).toBe(`Pearl · ${fixture.blocks.find((b: Json) => b.type === 'heading').text}`);
    expect(Object.keys(resident).sort()).toEqual(['block:b-late', 'block:b-trap', 'card:c-pearl']);
    // Made when the note did not serve doctors in practice; now hidden at that depth: still asked, with the faces stored then.
    const [stored] = await sql`select front, block_type from learning.cards where id = ${practice['card:c-mnemonic']!.id}`;
    // It keeps its kind too (R1-104): the block's type was stored on the card when it was made.
    expect([stored!.block_type, stored!.front]).not.toContain(null);
    expect(practice['card:c-mnemonic']).toMatchObject({ blockType: 'mnemonic', front: stored!.front });
    expect(pg['card:c-mnemonic']!.blockType).toBe('mnemonic');
    // A report says what she was shown: the stored faces for the card her depth hides, the live note's for one it shows.
    for (const [who, card] of [['practice', practice['card:c-mnemonic']!], ['pg', pg['card:c-mnemonic']!]] as const) expect((await call('POST', `/v1/cards/${card.id}/report`, {}, doctors[who])).status).toBe(200);
    const shown = await sql`select card_id, shown from learning.card_reports where card_id in ${sql([practice['card:c-mnemonic']!.id, pg['card:c-mnemonic']!.id])}`;
    expect(Object.fromEntries(shown.map((r) => [r.card_id, r.shown]))).toEqual({ [practice['card:c-mnemonic']!.id]: 'pinned', [pg['card:c-mnemonic']!.id]: 'live' });
  });
});
