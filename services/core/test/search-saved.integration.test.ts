import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SEARCH_INDEX, type SearchIndex } from '../src/modules/content/repository/search-index';
import { INDEX_TICK_MS, SearchIndexer } from '../src/modules/content/service/search-indexer.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres with pgvector (CLAUDE.md §5, ADR-0014). No URL is a red run, never a skip.
// No AI key here: search runs on its keyword legs (`degraded`), and the indexer's tick stops at "no key".
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const med = `ssv-med-${run}`;
const surg = `ssv-surg-${run}`;
const slug = `ssv-topic-${run}`;
const surgSlug = `ssv-surg-topic-${run}`;
// Words no other test file writes, so a shared database's other notes never answer these searches.
const both = `sva${run}`; // in a block of each of the two sections
const open = `svo${run}`; // only in the note's opening
const asked = `svq${run}`; // only in the first question's stem
const late = `svl${run}`; // only in the stem of a question a case asks in its second step
const stray = `svx${run}`; // only in a passage put in by hand, of a block the note does not hold
const heading = (id: string, level: 1 | 2, text: string): Json => ({ type: 'heading', id, level, text });

/** The fixture with an opening above its first section, a second section, and a case whose second step asks a question. */
const doc = (s: string, book: string, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug: s, book, title: 'How a fixture note is built' });
  const block = (id: string) => d.blocks.find((b: Json) => b.id === id);
  const at = (id: string) => d.blocks.findIndex((b: Json) => b.id === id);
  d.blocks.splice(at('b-cycle'), 0, heading('h-use', 1, '2 · How a fixture is used'));
  d.blocks.unshift({ type: 'text', id: 'b-open', content: `A note opens with a ${open} line before its first section.` });
  block('b-pearl').content = `Fixtures are read in ${both} order.`;
  block('b-cycle').content = `Write, then read, then ${both} check.`;
  d.questions.find((q: Json) => q.id === 'q-definition').stem = `Which ${asked} test comes first?`;
  block('b-case').steps.push({ id: 's2', prompt: 'And what next?', questionId: 'q-late', reveal: 'The second block.' });
  d.questions.push({ ...structuredClone(d.questions.find((q: Json) => q.id === 'q-order')), id: 'q-late', stem: `Which ${late} block comes second?` });
  edit(d);
  return d;
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';
let clock = Date.now();

const call = async (method: Method, path: string, body?: unknown, tok = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const A = '/v1/admin/content';
const publish = async (d: Json, extra: Json = {}) => {
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  const p = await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.', ...extra }, admin);
  expect(p.status, JSON.stringify(p.json)).toBe(200);
};
const save = async (body: Json, topic = slug, tok = doctor) => {
  const r = await call('PUT', routes.saved.save.path.replace(':id', randomUUID()), { topic, ...body }, tok);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json.item.id as string;
};
const remove = (id: string, tok = doctor) => call('DELETE', routes.saved.remove.path.replace(':id', id), undefined, tok);
const search = (q: string, scope = 'saved', tok = doctor, cursor?: string) => call('POST', routes.search.search.path, { q, scope, ...(cursor ? { cursor } : {}) }, tok);
/** What a saved search found, in order: a note hit by its block, a question by its id. */
const found = async (q: string, tok = doctor) => {
  const r = await search(q, 'saved', tok);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return (r.json.saved.items as Json[]).map((h) => (h.kind === 'note' ? `note:${h.anchor.block}` : `question:${h.questionId}`));
};
const status = async () => (await call('GET', `${routes.search.indexStatus.path}?topic=${slug}`, undefined, admin)).json;
const liveVersion = async () => (await sql`select live_version_id as id from content.topics where slug = ${slug}`)[0]!.id as string;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91990${run.slice(1)}`] });
  admin = await signIn(`+91990${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Saved Search Admin' }, admin);
  for (const [book, specialtyId, label] of [[med, 'general-medicine', 'SV1'], [surg, 'general-surgery', 'SV2']] as const) {
    await call('PUT', `${A}/books/${book}`, { title: `Saved search ${label}`, edition: '1e', shortLabel: label, specialtyId }, admin);
    await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Saving', pages: { from: 1, to: 50 } }, admin);
  }
  await publish(doc(slug, med));
  await publish(doc(surgSlug, surg));
  // Two residents in General Medicine: their book, their depth.
  const target = new Date(Date.now() + 200 * 86_400_000).toISOString().slice(0, 10);
  for (const phone of [`+91991${run.slice(1)}`, `+91992${run.slice(1)}`]) {
    const tok = await signIn(phone);
    const prof = await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine', examId: 'exit-exam', targetDate: target, dailyMinutes: 30, complete: true }, tok);
    expect(prof.status, JSON.stringify(prof.json)).toBe(200);
    if (doctor) other = tok;
    else doctor = tok;
  }
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('search inside what a doctor saved (R1-22, R1-23)', () => {
  let use = '';
  let opening = '';

  it('1. nothing saved: nothing found, and “all” no longer carries a saved part', async () => {
    const r = await search(both);
    expect(r.json).toMatchObject({ book: expect.any(String), degraded: false, saved: { state: 'no_match', items: [], next: null } });
    const all = await search(both, 'all');
    expect(Object.keys(all.json).sort()).toEqual(['book', 'concepts', 'degraded', 'notes', 'questions']);
    expect((await search(both, 'saved', '')).status).toBe(401);
  });

  it('2. a word that is in a saved section and in an unsaved one is found only in the saved one', async () => {
    use = await save({ kind: 'section', block: 'b-steps' });
    expect(await found(both)).toEqual(['note:b-cycle']);
    const r = await search(both);
    expect(r.json.saved).toMatchObject({ state: 'ok', next: null, partial: false });
    // A page past the end is empty; a cursor past the deepest page is refused.
    expect((await search(both, 'saved', doctor, '100')).json.saved).toMatchObject({ state: 'no_match', items: [], next: null });
    expect((await search(both, 'saved', doctor, '101')).status).toBe(400);
    expect(r.json.saved.items[0]).toMatchObject({ kind: 'note', topic: { slug }, anchor: { block: 'b-cycle', part: null }, section: '2 · How a fixture is used', matchedBy: 'keyword' });
    // The same words under Notes reach both sections.
    const notes = ((await search(both, 'notes')).json.notes.items as Json[]).map((n) => n.anchor.block);
    expect(notes.sort()).toEqual(['b-cycle', 'b-pearl']);
  });

  it('3. the note’s opening is a section too, and a saved question is found by its stem', async () => {
    expect(await found(open)).toEqual([]);
    opening = await save({ kind: 'section', block: 'b-open' });
    expect(await found(open)).toEqual(['note:b-open']);
    expect(await found(asked)).toEqual([]);
    const q = await save({ kind: 'question', questionId: 'q-definition' });
    const r = await search(asked);
    expect(r.json.saved.items).toHaveLength(1);
    expect(r.json.saved.items[0]).toMatchObject({ kind: 'question', questionId: 'q-definition', block: 'q-definition-check', topic: { slug } });
    // The stem only: none of the question's options or its explanation's words.
    const q1 = fixture.questions.find((x: Json) => x.id === 'q-definition');
    const secret = [...q1.options.map((o: Json) => o.text), q1.explanation.whyRight, ...q1.explanation.memoryCues, ...Object.values(q1.explanation.allOptions)] as string[];
    expect(secret.length).toBeGreaterThan(4);
    for (const words of secret) expect(JSON.stringify(r.json)).not.toContain(words);
    expect(r.json.saved.partial).toBe(false);
    // A removed item is searched no more; the undo of the remove brings it back into the search.
    expect((await remove(q)).status).toBe(200);
    expect(await found(asked)).toEqual([]);
    expect((await call('POST', routes.saved.restore.path.replace(':id', q))).status).toBe(200);
    expect((await search(asked)).json.saved.items).toHaveLength(1);
    expect((await remove(q)).status).toBe(200);
    expect(await found(asked)).toEqual([]);
  });

  it('4. one doctor’s saves never widen another’s search', async () => {
    expect(await found(both, other)).toEqual([]);
    const theirs = await save({ kind: 'section', block: 'b-pearl' }, slug, other);
    expect(await found(both, other)).toEqual(['note:b-pearl']);
    expect(await found(both)).toEqual(['note:b-cycle']);
    await remove(theirs, other);
  });

  it('5. a question a case asks in a later step can be saved and is never a result: its stem gives the reveal away', async () => {
    await save({ kind: 'question', questionId: 'q-late' });
    expect(await found(late)).toEqual([]);
    expect((await search(late, 'questions')).json.questions.items).toEqual([]);
  });

  it('6. a saved section of another specialty’s book is kept in Saved and not searched (the doctor’s own textbook only)', async () => {
    const theirs = await save({ kind: 'section', block: 'b-cycle' }, surgSlug);
    expect(await found(both)).toEqual(['note:b-cycle']);
    expect((await search(both)).json.saved.items.every((h: Json) => h.topic.slug === slug)).toBe(true);
    await remove(theirs);
  });

  it('7. passages written before sections were recorded are filled by the indexer’s tick, with no AI key, and found again', async () => {
    const version = await liveVersion();
    // As an older build left them: no section, one piece today's cutting would not produce, and (it cannot be) a
    // passage of a block the note does not hold, with a word of its own.
    await sql`update content.search_passages set section_id = null where version_id = ${version}`;
    await sql`insert into content.search_passages (topic_id, version_id, book_id, kind, anchor_id, part, seq, block_type, title, section, text, text_hash)
              select topic_id, version_id, book_id, kind, 'b-ghost', null, 0, block_type, title, null, ${`A ${stray} line no block holds.`}, 'ghost' from content.search_passages where version_id = ${version} and anchor_id = 'b-open' and seq = 0`;
    await sql`insert into content.search_passages (topic_id, version_id, book_id, kind, anchor_id, part, seq, block_type, title, section, text, text_hash)
              select topic_id, version_id, book_id, kind, anchor_id, part, 7, block_type, title, section, text, text_hash from content.search_passages where version_id = ${version} and anchor_id = 'b-cycle' and seq = 0`;
    expect(await found(both)).toEqual([]);
    const before = await status();
    expect(before.sectionless).toBeGreaterThan(5);
    // A shared database holds other runs' notes from before sections were recorded: a tick fills so many versions, so tick until done.
    let filled = 0;
    for (let i = 0; i < 200; i++) {
      const t = await app.get(SearchIndexer).tick(new Date((clock += INDEX_TICK_MS)));
      expect(t).toMatchObject({ skipped: 'no-key', embedded: 0 });
      filled += t.filled;
      if (!t.filled) break;
    }
    expect(filled).toBeGreaterThanOrEqual(before.sectionless);
    expect((await status()).sectionless).toBe(0);
    expect(await found(both)).toEqual(['note:b-cycle']);
    expect(await found(open)).toEqual(['note:b-open']);
    // The stray passage is set aside: never under the saved opening (or any section), though Notes still has it.
    expect((await sql`select section_id from content.search_passages where version_id = ${version} and anchor_id = 'b-ghost'`)[0]!.section_id).toBe('-');
    expect(await found(stray)).toEqual([]);
    expect(((await search(stray, 'notes')).json.notes.items as Json[]).map((n) => n.anchor.block)).toEqual(['b-ghost']);
    // Questions keep none: they are found by their own id.
    expect((await sql`select count(*)::int as n from content.search_passages where version_id = ${version} and kind = 'question' and section_id is not null`)[0]!.n).toBe(0);
    expect((await app.get(SearchIndexer).tick(new Date((clock += INDEX_TICK_MS)))).filled).toBe(0);
  });

  it('8. a new version: a heading that became a sub-heading is a section no more, while the note’s other saved sections are still searched', async () => {
    const old = await liveVersion();
    await publish(doc(slug, med, (d) => (d.blocks.find((b: Json) => b.id === 'h-use').level = 2)));
    // The publish wrote its own rows with their sections: nothing waits for a fill.
    expect((await status()).sectionless).toBe(0);
    expect(await found(both)).toEqual([]);
    expect(await found(open)).toEqual(['note:b-open']);
    expect(old).not.toBe(await liveVersion());
    // A fill is only for the version that is the topic's live one: asked for another (here the surgery note's, whose
    // rows wait for their section), it does nothing and leaves those rows as they are.
    const index = app.get<SearchIndex>(SEARCH_INDEX);
    const surgVersion = (await sql`select live_version_id as id from content.topics where slug = ${surgSlug}`)[0]!.id as string;
    await sql`update content.search_passages set section_id = null where version_id = ${surgVersion}`;
    const waiting = async () => (await sql`select count(*)::int as n from content.search_passages where version_id = ${surgVersion} and kind = 'block' and section_id is null`)[0]!.n as number;
    const n = await waiting();
    expect(await index.fillSections(slug, surgVersion)).toBe(0);
    expect(await waiting()).toBe(n);
    expect(await index.fillSections(surgSlug, surgVersion)).toBe(n);
    // Saved again from the same block, it is the section above now, and both blocks are in it.
    await save({ kind: 'section', block: 'b-cycle' });
    expect((await found(both)).sort()).toEqual(['note:b-cycle', 'note:b-pearl']);
    expect([use, opening].every(Boolean)).toBe(true);
  });

  it('9. a withdrawn note’s saved sections return nothing', async () => {
    const w = await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'Pulled for the test.' }, admin);
    expect(w.status, JSON.stringify(w.json)).toBe(200);
    expect((await search(open)).json.saved).toMatchObject({ state: 'no_match', items: [] });
  });
});
