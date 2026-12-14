import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AI, type AiPort, type EmbedRequest } from '../src/modules/ai';
import { INDEX_TICK_MS, SearchIndexer } from '../src/modules/content/service/search-indexer.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres with pgvector (CLAUDE.md §5, ADR-0014). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
const CODE = '000000';
const run = String(Date.now()).slice(-8);
// A word no other test file writes, so a shared database's other notes never answer these searches.
const token = `zq${run}`;
/** Only in the pearl as a whole word, and as the start of a longer word in another block: exact must rank first. */
const exactWord = `zp${run}`;
/** Only in the trap: once in its own title, once in its body. */
const trapWord = `zt${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const med = `srch-med-${run}`;
const surg = `srch-surg-${run}`;
const slug = `srch-topic-${run}`;
const surgSlug = `srch-surg-topic-${run}`;
const doc = (s: string, book: string, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = s;
  d.topic.book = book;
  d.topic.title = `Sample ${token} topic`;
  const block = (id: string) => d.blocks.find((b: Json) => b.id === id);
  block('h-what').text = `Duke ${token} criteria`;
  block('b-pearl').content = `Blood cultures for ${token} come before the echo, ${exactWord}.`;
  block('b-cycle').content = `Write, then read, then ${exactWord}ide check.`;
  Object.assign(block('b-trap'), { title: `A fixture is not ${trapWord} content`, content: `Thinking a fixture is real: the ${trapWord} never is.` });
  block('b-mnemonic').expansion = `Write, Read, Check ${token} depth`;
  d.questions.find((q: Json) => q.id === 'q-definition').stem = `Which ${token} test comes first?`;
  edit(d);
  return d;
};

/**
 * The embedding vendor, faked (the database never is). PLUMBING ONLY: vectors are word counts folded into 768
 * numbers. One phrase that shares no word with the note is given the pearl's own vector, so the meaning leg can be
 * seen to find what keywords cannot; how well the real model does that is the staging eval.
 */
let pearlText = '';
let queryFails = false;
const vectorOf = (text: string) => {
  const v = Array.from({ length: 768 }, () => 0);
  for (const w of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) v[[...w].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 768, 7)]! += 1;
  v[767] = (v[767] ?? 0) + 0.001;
  return v;
};
const fakeAi: AiPort = {
  generate: async () => ({ ok: false, code: 'AI_NOT_CONFIGURED' }),
  embed: async (r: EmbedRequest) => {
    if (r.task === 'query' && queryFails) return { ok: false, code: 'AI_REJECTED' };
    for (const t of r.texts) if (r.task === 'document' && t.includes('Blood cultures for')) pearlText = t;
    // Any other query points where no note is (a shared database holds other runs' copies of this note, which a
    // word-count vector would find), so only the one phrase exercises the meaning leg.
    const far = Array.from({ length: 768 }, (_, i) => (i === 766 ? 1 : 0));
    return { ok: true, vectors: r.texts.map((t) => (r.task === 'document' ? vectorOf(t) : t === 'pinkish eruption' ? vectorOf(pearlText) : far)), model: 'gemini-embedding-001' };
  },
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let clock = Date.now();

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, tok = doctor) => {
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
  expect(imported.status).toBe(200);
  const p = await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.' }, admin);
  expect(p.status).toBe(200);
};
const search = (q: string, scope = 'all', cursor?: string, tok = doctor) => call('POST', routes.search.search.path, { q, scope, ...(cursor ? { cursor } : {}) }, tok);

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+9195${run}`] }, [{ token: AI, value: fakeAi }]);
  admin = await signIn(`+9195${run}`);
  doctor = await signIn(`+9196${run}`);
  await call('PATCH', '/v1/me', { displayName: 'Search Admin' }, admin);
  for (const [book, specialtyId, label] of [[med, 'general-medicine', 'SM1'], [surg, 'general-surgery', 'SS1']] as const) {
    await call('PUT', `${A}/books/${book}`, { title: `Search ${label}`, edition: '1e', shortLabel: label, specialtyId }, admin);
    await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Searching', pages: { from: 1, to: 50 } }, admin);
  }
  await publish(doc(slug, med));
  await publish(doc(surgSlug, surg));
  // A resident in General Medicine: their book, their depth.
  const target = new Date(Date.now() + 200 * 86_400_000).toISOString().slice(0, 10);
  const prof = await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine', examId: 'exit-exam', targetDate: target, dailyMinutes: 30, complete: true });
  expect(prof.status).toBe(200);
  const indexer = app.get(SearchIndexer);
  for (let i = 0; i < 100; i++) {
    const t = await indexer.tick(new Date((clock += INDEX_TICK_MS)));
    if (!t.backfilled && !t.embedded && !t.failed && t.skipped === null) break;
  }
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('search (R1-23): scoped, keyword first, meaning within the floor', () => {
  it('only a signed-in doctor searches; bad words are refused', async () => {
    expect((await search(token, 'all', undefined, '')).status).toBe(401);
    expect((await search('a')).status).toBe(400);
    expect((await call('POST', routes.search.quick.path, { q: 'x'.repeat(101) })).status).toBe(400);
  });

  it('the quick pass finds the topic and its heading while typing, by keywords alone', async () => {
    const r = await call('POST', routes.search.quick.path, { q: `sample ${token}` });
    expect(r.status).toBe(200);
    expect(r.json.topics).toEqual([{ slug, title: `Sample ${token} topic`, chapter: { number: 1, title: 'Searching' }, matches: [[0, 6], [7, 7 + token.length]] }]);
    const h = await call('POST', routes.search.quick.path, { q: `duke ${token}` });
    expect(h.json.sections).toEqual([{ topic: { slug, title: `Sample ${token} topic` }, anchor: 'h-what', title: `Duke ${token} criteria`, matches: [[0, 4], [5, 5 + token.length]] }]);
  });

  it('the deep pass shows notes and question stems of the doctor’s own book, at their depth, never another specialty’s', async () => {
    const r = await search(token);
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ book: expect.any(String), degraded: false, concepts: { state: 'unavailable' } });
    expect(r.json.saved).toBeUndefined(); // `all` previews notes and questions only
    const notes = r.json.notes.items as Json[];
    expect(r.json.notes.state).toBe('ok');
    expect(notes.length).toBeLessThanOrEqual(3);
    expect(notes.every((n) => n.topic.slug === slug)).toBe(true); // never the surgery book's copy
    expect(notes.length).toBe(2); // at most 2 from one topic in the preview
    const all = await search(token, 'notes');
    const anchors = (all.json.notes.items as Json[]).map((n) => n.anchor.block);
    expect(anchors).toEqual(expect.arrayContaining(['h-what', 'b-pearl']));
    expect(anchors).not.toContain('b-mnemonic'); // a pg-only block: not this resident's depth
    const pearl = (all.json.notes.items as Json[]).find((n) => n.anchor.block === 'b-pearl')!;
    expect(pearl).toMatchObject({ page: 'SM1 p.11', blockType: 'pearl', blockTitle: null, matchedBy: 'keyword', chapter: { number: 1 } });
    const [from, to] = pearl.matches[0];
    expect(pearl.excerpt.slice(from, to)).toBe(token);
    const q = await search(token, 'questions');
    // The stem that names the words first; a question under a heading that names them follows (section words count).
    expect(q.json.questions.items[0]).toMatchObject({ questionId: 'q-definition', block: 'q-definition-check', excerpt: `Which ${token} test comes first?` });
    expect((q.json.questions.items as Json[]).find((x) => x.questionId === 'q-order')).toMatchObject({ block: 'b-case' });
    expect(JSON.stringify(q.json)).not.toContain('Fixed sample data'); // an option
    expect(q.json.notes).toBeUndefined();
  });

  it('a trap’s own title is sent apart from its passage, read from the live note, with her word marked in both', async () => {
    const hit = ((await search(trapWord, 'notes')).json.notes.items as Json[]).find((n) => n.anchor.block === 'b-trap')!;
    expect(hit).toMatchObject({ blockType: 'trap', blockTitle: { text: `A fixture is not ${trapWord} content` }, excerpt: `Thinking a fixture is real: the ${trapWord} never is.` });
    expect([hit.blockTitle.text.slice(...(hit.blockTitle.matches[0] as [number, number])), hit.excerpt.slice(...(hit.matches[0] as [number, number]))]).toEqual([trapWord, trapWord]);
  });

  it('a question found says where she stands on it: not tried, then her counted answer; practice does not move it', async () => {
    const standing = async () => ((await search(token, 'questions')).json.questions.items as Json[]).find((x) => x.questionId === 'q-definition')!.standing;
    expect(await standing()).toBe('notTried');
    const answer = (chosen: string) => call('POST', `/v1/learning/topics/${slug}/attempts`, { attemptId: randomUUID(), questionId: 'q-definition', phase: 'note', chosen, confidence: 'sure' });
    expect((await answer('A')).json.attempt).toMatchObject({ counted: true, correct: false });
    expect(await standing()).toBe('wrong');
    expect((await answer('B')).json.attempt).toMatchObject({ counted: false, correct: true });
    expect(await standing()).toBe('wrong');
  });

  it('meaning finds what shares no word with the note; nothing outside the floor is ever returned', async () => {
    const r = await search('pinkish eruption', 'notes');
    expect(r.json.notes.items[0]).toMatchObject({ topic: { slug }, anchor: { block: 'b-pearl' }, matchedBy: 'meaning', matches: [] });
    expect((await search(`qv${run}none`, 'notes')).json.notes).toMatchObject({ state: 'no_match', items: [] });
    // Only some of the words, and not near in meaning: another subject that shares a word, so not a match...
    expect((await search(`${token} qx${run}`, 'notes')).json.notes).toMatchObject({ state: 'no_match', items: [] });
    // Every word, the last half typed (by its stem too): still a match while meaning runs.
    expect((await search(`${token} cultur`, 'notes')).json.notes.items[0]).toMatchObject({ anchor: { block: 'b-pearl' }, matchedBy: 'keyword' });
    // ...unless the model is down: then the words are all there is.
    queryFails = true;
    const wordsOnly = await search(`${token} qy${run}`, 'notes');
    queryFails = false;
    expect(wordsOnly.json.notes.items.length).toBeGreaterThan(0);
  });

  it('an exact word ranks above a longer word it starts (MI before Mitral)', async () => {
    const r = await search(exactWord, 'notes');
    const items = r.json.notes.items as Json[];
    expect(items.map((n) => n.anchor.block)).toEqual(['b-pearl', 'b-cycle']);
    expect(items[0]!.matches.length).toBeGreaterThan(0);
  });

  it('without the model the deep pass runs on keywords and says so', async () => {
    queryFails = true;
    const r = await search(`${token} blood`, 'notes');
    queryFails = false;
    expect(r.json.degraded).toBe(true);
    expect(r.json.notes.items[0]).toMatchObject({ anchor: { block: 'b-pearl' }, matchedBy: 'keyword' });
  });

  it('pages one scope with an opaque cursor, and concepts answer unavailable', async () => {
    // Every passage under the heading that names the token matches: more than one page.
    const first = await search(token, 'notes');
    expect(first.json.notes.items).toHaveLength(10);
    expect(first.json.notes.next).toBe('10');
    const second = await search(token, 'notes', first.json.notes.next);
    const seen = new Set((first.json.notes.items as Json[]).map((n) => n.anchor.block));
    expect((second.json.notes.items as Json[]).length).toBeGreaterThan(0);
    expect((second.json.notes.items as Json[]).every((n) => !seen.has(n.anchor.block))).toBe(true);
    expect((await search(token, 'notes', 'nope')).status).toBe(400);
    expect((await search(token, 'concepts')).json).toMatchObject({ concepts: { state: 'unavailable', items: [] } });
  });

  it('an admin probes a phrase: every distance, the floor, and what passes a doctor’s search; a doctor cannot', async () => {
    const probe = (body: Json, tok = admin) => call('POST', routes.search.probe.path, body, tok);
    expect((await probe({ q: 'pinkish eruption', specialtyId: 'general-medicine' }, doctor)).status).toBe(403);
    expect((await probe({ q: 'p' })).status).toBe(400);
    const near = await probe({ q: 'pinkish eruption', specialtyId: 'general-medicine', segment: 'resident' });
    expect(near.status).toBe(200);
    expect(near.json).toMatchObject({ specialtyId: 'general-medicine', segment: 'resident', book: expect.any(String), model: 'gemini-embedding-001', floor: 0.38, embedded: true, meaningFailed: false, keywordFailed: false });
    expect(near.json.hits[0]).toMatchObject({ topic: slug, block: 'b-pearl', part: null, keyword: null, shown: true });
    expect(near.json.hits[0].distance).toBeLessThan(0.0001);
    // One row per block, however many passages a block has.
    const keys = (near.json.hits as Json[]).map((h) => `${h.topic}/${h.block}`);
    expect(new Set(keys).size).toBe(keys.length);
    // The word: found by keyword, passing whatever its distance; the nearest by meaning alone sit outside the floor.
    const word = await probe({ q: exactWord, specialtyId: 'general-medicine', segment: 'resident' });
    const hits = word.json.hits as Json[];
    expect(hits.find((h) => h.topic === slug && h.block === 'b-pearl')).toMatchObject({ keyword: 'strong', shown: true });
    expect(hits.some((h) => h.keyword === null && h.distance > 0.38 && h.shown === false)).toBe(true);
    // A specialty with nothing published (or a mistyped id): said so, nothing read.
    expect((await probe({ q: exactWord, specialtyId: `none-${run}` })).json).toMatchObject({ book: null, embedded: false, hits: [] });
    // No specialty named: the admin's own study (here a surgery resident), never another book. No model: words only, said so.
    const target = new Date(Date.now() + 200 * 86_400_000).toISOString().slice(0, 10);
    expect((await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'general-surgery', examId: 'exit-exam', targetDate: target, dailyMinutes: 30, complete: true }, admin)).status).toBe(200);
    queryFails = true;
    const own = await probe({ q: `${exactWord} cultures` }); // words not asked before: a query's vector is kept a while
    queryFails = false;
    expect(own.json).toMatchObject({ specialtyId: 'general-surgery', segment: 'resident', embedded: false, meaningFailed: false });
    expect((own.json.hits as Json[]).some((h) => h.topic === surgSlug && h.block === 'b-pearl')).toBe(true);
    expect((own.json.hits as Json[]).every((h) => h.distance === null && h.keyword !== null && h.topic !== slug)).toBe(true);
  });

  it('inside what the doctor saved: by words and by meaning, both kinds in one list, paged (R1-22)', async () => {
    const save = (body: Json) => call('PUT', routes.saved.save.path.replace(':id', randomUUID()), { topic: slug, ...body });
    expect((await save({ kind: 'section', block: 'b-pearl' })).status).toBe(200);
    // Only a section is saved: the question legs do not run, and nothing is called degraded.
    const byMeaning = await search('pinkish eruption', 'saved');
    expect(byMeaning.json).toMatchObject({ degraded: false, saved: { state: 'ok' } });
    expect(byMeaning.json.saved.items[0]).toMatchObject({ kind: 'note', anchor: { block: 'b-pearl' }, matchedBy: 'meaning' });
    expect((await search(`qv${run}none`, 'saved')).json).toMatchObject({ degraded: false, saved: { state: 'no_match', items: [] } });
    // With a saved question too, its stem joins the same list; pages do not repeat.
    expect((await save({ kind: 'question', questionId: 'q-definition' })).status).toBe(200);
    const first = await search(token, 'saved');
    expect(first.json.saved.items).toHaveLength(10);
    expect(first.json.saved.next).toBe('10');
    const second = await search(token, 'saved', first.json.saved.next);
    const id = (h: Json) => (h.kind === 'note' ? `n:${h.anchor.block}` : `q:${h.questionId}`);
    const ids = [...first.json.saved.items, ...second.json.saved.items].map(id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('q:q-definition');
    expect(ids).not.toContain('n:b-mnemonic'); // a pg-only block: not this resident's depth
  });

  it('a withdrawn note leaves search at once', async () => {
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'Testing search.' }, admin)).status).toBe(200);
    expect((await search(token, 'notes')).json.notes.state).toBe('no_match');
    expect((await call('POST', routes.search.quick.path, { q: `sample ${token}` })).json.topics).toEqual([]);
  });

  it('a doctor searching too fast is told to wait', async () => {
    const other = await signIn(`+9197${run}`);
    const statuses: number[] = [];
    for (let i = 0; i < 121; i++) statuses.push((await call('POST', routes.search.quick.path, { q: token }, other)).status);
    expect(statuses.slice(0, 120).every((s) => s === 200)).toBe(true);
    expect(statuses[120]).toBe(429);
  });
});
