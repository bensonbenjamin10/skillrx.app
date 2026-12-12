import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, RX_ASKS_PER_DAY, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AI, type AiPort, type AiRequest } from '../src/modules/ai';
import { INDEX_TICK_MS, SearchIndexer } from '../src/modules/content/service/search-indexer.service';
import { AskRxService } from '../src/modules/learning/service/ask-rx.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres with pgvector (CLAUDE.md §5, ADR-0014). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
const CODE = '000000';
const run = String(Date.now()).slice(-8);
/** Words no other test file writes, so a shared database's other notes never answer these asks. */
const token = `zr${run}`;
const elsewhere = `zs${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `rxask-med-${run}`;
const slug = `rxask-topic-${run}`;
const otherSlug = `rxask-other-${run}`;
const doc = (s: string, order: number, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = s;
  d.topic.book = book;
  d.topic.order = order;
  d.topic.title = s === slug ? 'How a fixture note is built' : 'Other sample note';
  edit(d);
  return d;
};
const block = (d: Json, id: string) => d.blocks.find((b: Json) => b.id === id);

/**
 * The model, faked (the database never is). Each test queues what Rx "says"; a reply is built from the prompt it was
 * sent, so it cites the per-request keys the server really gave it. How good the real model's answers are is the
 * staging check.
 */
type Say = string | ((prompt: string) => Json);
/** Set to hold every answer until it resolves (asks sent at once must all be in flight together). */
let gate: Promise<void> | null = null;
const asked: AiRequest[] = [];
const says: Say[] = [];
const keyFor = (prompt: string, needle: string): string => {
  for (const m of prompt.matchAll(/<passage key="(p\d+)"[^>]*>\n([\s\S]*?)\n<\/passage>/g)) if (m[2]!.includes(needle)) return m[1]!;
  throw new Error(`no passage holds "${needle}"`);
};
const answer = (over: Json): Json => ({ answerable: true, lead: '', points: [], compare: null, show: null, askNext: [], missing: '', says: '', saysPassage: null, ...over });
const usage = { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 };
const fakeAi: AiPort = {
  // Queries point where no note is: only keywords find passages here (the meaning leg is search's own test).
  embed: async (r) => ({ ok: true, vectors: r.texts.map((t) => Array.from({ length: 768 }, (_, i) => (r.task === 'query' ? (i === 766 ? 1 : 0) : ((t.length + i) % 7) / 7 + 0.01))), model: 'gemini-embedding-001' }),
  generate: async (r) => {
    asked.push(r);
    if (r.purpose === 'ask.openers') return { ok: true, text: JSON.stringify({ questions: ['Why does a test need one?', 'How is it different from a seed?'] }), model: 'fake', usage };
    const say = says.shift();
    await gate;
    if (say === undefined) throw new Error('the test queued no reply for this ask');
    return typeof say === 'string' ? { ok: false, code: say as 'AI_TIMEOUT' } : { ok: true, text: JSON.stringify(say(r.prompt)), model: 'fake', usage };
  },
};
const calls = (purpose: string) => asked.filter((r) => r.purpose === purpose).length;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, tok = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const resident = async (phone: string, specialtyId: string) => {
  const tok = await signIn(phone);
  const target = new Date(Date.now() + 200 * 86_400_000).toISOString().slice(0, 10);
  const prof = await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId, examId: 'exit-exam', targetDate: target, dailyMinutes: 30, complete: true }, tok);
  expect(prof.status).toBe(200);
  return tok;
};
const A = '/v1/admin/content';
const publish = async (d: Json) => {
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status).toBe(200);
  const p = await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.' }, admin);
  expect(p.status).toBe(200);
};
const index = async () => {
  const indexer = app.get(SearchIndexer);
  let clock = Date.now();
  for (let i = 0; i < 100; i++) {
    const t = await indexer.tick(new Date((clock += INDEX_TICK_MS)));
    if (!t.backfilled && !t.embedded && !t.failed && t.skipped === null) break;
  }
};
const R = routes.rxAsk;
const ask = (body: Json, tok = doctor) => call('POST', R.ask.path, { askId: randomUUID(), ...body }, tok);
const get = (id: string, tok = doctor) => call('GET', R.get.path.replace(':id', id), undefined, tok);
/** Asks, lets Rx finish in the background, and reads the answer as the app does. */
const answered = async (body: Json, say?: Say, tok = doctor) => {
  if (say !== undefined) says.push(say);
  const first = await ask(body, tok);
  expect(first.status).toBe(200);
  await app.get(AskRxService).idle();
  return { first: first.json.ask as Json, ask: (await get(first.json.ask.askId, tok)).json.ask as Json };
};
const onRow = { topic: slug, anchor: { block: 'b-kinds', part: 'r2' } };
const seedAnswer: Say = (p) =>
  answer({
    lead: 'A seed fills a local database; a fixture feeds a test.',
    points: [
      { text: 'A seed is used for local databases.', passage: keyFor(p, 'Seed'), quote: 'Local  databases', label: 'What a seed is for' },
      { text: 'A fixture is fixed sample data that a test reads.', passage: keyFor(p, 'fixed sample data'), quote: 'fixed sample data', label: 'The definition' },
    ],
    askNext: ['Why keep them apart?', 'Show me a fixture', 'this one is far too long to be offered as a next question'],
  });

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91986${run.slice(1)}`] }, [{ token: AI, value: fakeAi }]);
  admin = await signIn(`+91986${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Rx Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Ask Rx Textbook', edition: '1e', shortLabel: 'AR1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Asking', pages: { from: 1, to: 50 } }, admin);
  await publish(doc(slug, 1, (d) => (block(d, 'b-pearl').content = `Fixtures for ${token} are read in order: the first block comes first.`)));
  await publish(doc(otherSlug, 2, (d) => (block(d, 'b-pearl').content = `A ${elsewhere} run keeps its fixtures in one folder.`)));
  doctor = await resident(`+91987${run.slice(1)}`, 'general-medicine');
  await index();
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('Ask Rx (R1-21): a doctor selects a line, asks, and Rx answers from their notes', () => {
  let firstId = '';

  it('1. selecting a line offers two questions and "Check me", made once per line', async () => {
    const body = { topic: slug, anchor: { block: 'b-definition' } };
    const a = await call('POST', R.openers.path, body);
    expect(a.status).toBe(200);
    expect(a.json).toEqual({ suggestions: ['Why does a test need one?', 'How is it different from a seed?'], check: { questionId: 'q-definition', block: 'q-definition-check' }, left: RX_ASKS_PER_DAY });
    const sent = asked.at(-1)!;
    expect(sent.prompt).toContain('selected="true"');
    expect(sent.prompt).not.toMatch(/b-definition|b-kinds/);
    expect((await call('POST', R.openers.path, body)).json.suggestions).toHaveLength(2);
    expect(calls('ask.openers')).toBe(1);
    // Made per line and per depth: another row of a table, and a doctor at another depth, get their own.
    for (const part of ['r1', 'r2', 'r2']) expect((await call('POST', R.openers.path, { topic: slug, anchor: { block: 'b-kinds', part } })).status).toBe(200);
    expect(calls('ask.openers')).toBe(3);
    expect(asked.at(-1)!.prompt).toContain('The exact words they selected in it (JSON string): "Seed · Local databases"');
    const noDepth = await signIn(`+91984${run.slice(1)}`);
    expect((await call('POST', R.openers.path, body, noDepth)).json.suggestions).toHaveLength(2);
    expect(calls('ask.openers')).toBe(4);
    expect((await call('POST', R.openers.path, { topic: slug, anchor: { block: 'b-kinds', part: 'r9' } })).status).toBe(404);
    expect((await call('GET', R.today.path)).json).toEqual({ left: RX_ASKS_PER_DAY, perDay: RX_ASKS_PER_DAY });
    // A line with no question that teaches it offers no check; a line that is not in the note, or not at this depth, is not found.
    expect((await call('POST', R.openers.path, { topic: slug, anchor: { block: 'b-trap' } })).json.check).toBeNull();
    expect((await call('POST', R.openers.path, { topic: slug, anchor: { block: 'b-nope' } })).status).toBe(404);
    expect((await call('POST', R.openers.path, { topic: slug, anchor: { block: 'b-mnemonic' } })).status).toBe(404);
    expect((await call('POST', R.openers.path, { topic: 'no-such-note', anchor: { block: 'b-definition' } })).status).toBe(404);
  });

  it('2. an ask returns "reading" at once, then the answer with numbered marks on the exact words', async () => {
    const { first, ask: a } = await answered({ ...onRow, question: 'How is a seed different from a fixture?' }, seedAnswer);
    firstId = a.askId;
    expect([first.state, first.answer]).toEqual(['reading', null]);
    expect(first.reading[0]).toMatchObject({ topic: { slug }, what: 'table' });
    expect(first.left).toBe(RX_ASKS_PER_DAY - 1);
    expect([a.state, a.topic, a.version]).toEqual(['answer', { slug, title: 'How a fixture note is built' }, 1]);
    expect(a.answer.lead).toBe('A seed fills a local database; a fixture feeds a test.');
    // The quote's place: the row's second cell, and the bold words of the definition, as character ranges.
    expect(a.answer.marks).toEqual([
      { n: 1, block: 'b-kinds', part: 'r2', cell: 1, range: [0, 15], label: 'What a seed is for' },
      { n: 2, block: 'b-definition', part: null, cell: null, range: [13, 30], label: 'The definition' },
    ]);
    expect(a.answer.parts).toEqual([
      { type: 'point', text: 'A seed is used for local databases.', mark: 1 },
      { type: 'point', text: 'A fixture is fixed sample data that a test reads.', mark: 2 },
    ]);
    expect(a.answer.sources).toEqual([{ topic: { slug, title: 'How a fixture note is built' }, label: '1 · What a fixture is', block: 'b-kinds' }]);
    expect(a.answer.askNext).toEqual(['Why keep them apart?', 'Show me a fixture']);
    expect(a.check).toBeNull();
    expect([a.noteChanged, a.reported, a.left]).toEqual([false, false, RX_ASKS_PER_DAY - 1]);
    // The model saw the selected row first and keys only: never a block id, never an option or a reveal.
    const sent = asked.at(-1)!;
    expect(sent.prompt.indexOf('selected="true"')).toBeLessThan(sent.prompt.indexOf('fixed sample data'));
    expect(sent.prompt).not.toMatch(/b-kinds|b-definition|The first block\./);
  });

  it('3. a retry with the same id asks once; a different question on that id, or another doctor, is refused', async () => {
    const before = calls('ask.rx');
    const body = { askId: firstId, ...onRow, question: 'How is a seed different from a fixture?' };
    const again = await call('POST', R.ask.path, body);
    expect([again.status, again.json.ask.state, again.json.ask.left]).toEqual([200, 'answer', RX_ASKS_PER_DAY - 1]);
    expect(calls('ask.rx')).toBe(before);
    expect((await call('POST', R.ask.path, { ...body, question: 'Something else?' })).json.error.code).toBe('CONFLICT');
    const stranger = await resident(`+91988${run.slice(1)}`, 'general-medicine');
    expect((await get(firstId, stranger)).status).toBe(404);
    expect((await call('POST', R.ask.path, body, stranger)).status).toBe(409);
    expect((await call('POST', R.ask.path, { askId: randomUUID(), question: 'x' })).status).toBe(400);
    expect((await call('POST', R.ask.path, { askId: randomUUID(), question: 'An anchor with no note?', anchor: { block: 'b-kinds' } })).status).toBe(400);
    expect((await ask({ topic: slug, anchor: { block: 'b-nope' }, question: 'What is this?' })).status).toBe(404);
  });

  it('4. a follow-up is told what was said, and a comparison comes back as a card with marks', async () => {
    const { ask: a } = await answered({ ...onRow, parentId: firstId, question: 'Compare the two' }, (p) =>
      answer({
        lead: 'They differ in what reads them.',
        points: [{ text: 'A fixture is for tests.', passage: keyFor(p, 'Kind: Fixture'), quote: 'Tests', label: 'Fixture row' }],
        compare: { columns: ['Fixture', 'Seed'], rows: [{ label: 'Used for', a: 'Tests', aPassage: keyFor(p, 'Kind: Fixture'), b: 'Local databases', bPassage: keyFor(p, 'Kind: Seed') }, { label: 'Kind', a: 'Sample data', aPassage: null, b: 'Sample data', bPassage: null }] },
      }),
    );
    const sent = asked.at(-1)!;
    expect(sent.prompt).toContain('Earlier in this conversation');
    expect(sent.prompt).toContain('How is a seed different from a fixture?');
    expect(a.answer.parts[0]).toEqual({
      type: 'compare',
      columns: ['Fixture', 'Seed'],
      rows: [
        { label: 'Used for', cells: [{ text: 'Tests', mark: 1 }, { text: 'Local databases', mark: 2 }] },
        { label: 'Kind', cells: [{ text: 'Sample data', mark: null }, { text: 'Sample data', mark: null }] },
      ],
    });
    expect(a.answer.marks.map((m: Json) => [m.n, m.part, m.cell])).toEqual([[1, 'r1', null], [2, 'r2', null], [3, 'r1', 1]]);
    expect((await ask({ ...onRow, parentId: randomUUID(), question: 'And then?' })).status).toBe(404);
  });

  it('5. a number that is not in the notes is never passed on; what the notes lack is said plainly', async () => {
    const guess = await answered({ ...onRow, question: 'How many days does a seed last?' }, (p) =>
      answer({ lead: 'A seed lasts 45 days.', points: [{ text: 'Seeds expire after 45 days.', passage: keyFor(p, 'Seed'), quote: 'Seed', label: 'Seed row' }] }),
    );
    expect([guess.ask.state, guess.ask.answer]).toEqual(['notInNote', null]);
    expect(guess.ask.notInNote).toEqual({ missing: 'I can\'t answer that from your notes without guessing.', says: null, sources: [] });
    const lacks = await answered({ ...onRow, question: 'Who invented fixtures?' }, (p) =>
      answer({ answerable: false, missing: 'Your notes do not say who invented fixtures.', says: 'They say a fixture is fixed sample data.', saysPassage: keyFor(p, 'fixed sample data') }),
    );
    expect(lacks.ask.notInNote).toEqual({
      missing: 'Your notes do not say who invented fixtures.',
      says: 'They say a fixture is fixed sample data.',
      sources: [{ topic: { slug, title: 'How a fixture note is built' }, label: '1 · What a fixture is', block: 'b-definition' }],
    });
    expect(lacks.ask.left).toBe(RX_ASKS_PER_DAY - 4);
  });

  it('6. when Rx is down the app is told to try again, and the day is not charged', async () => {
    const { ask: a } = await answered({ ...onRow, question: 'Is Rx there?' }, 'AI_TIMEOUT');
    expect([a.state, a.answer, a.notInNote, a.left]).toEqual(['unavailable', null, null, RX_ASKS_PER_DAY - 4]);
    // An ask left pending by a process that stopped is the same: unavailable, and no longer counted.
    const id = randomUUID();
    await sql`insert into learning.rx_asks (id, doctor_id, day, question, created_at) select ${id}, doctor_id, day, 'Lost?', now() - interval '5 minutes' from learning.rx_asks where id = ${firstId}`;
    expect((await get(id)).json.ask.state).toBe('unavailable');
    expect((await sql`select state, failure from learning.rx_asks where id = ${id}`)[0]).toMatchObject({ state: 'failed', failure: 'RX_ABANDONED' });
  });

  it('7. a line from another note is a source chip, never a mark; asked from Search, Rx reads every note of the doctor\'s textbook', async () => {
    const { ask: a } = await answered({ ...onRow, question: `Where does a ${elsewhere} run keep fixtures?` }, (p) =>
      answer({ lead: 'In one folder.', points: [{ text: 'It keeps its fixtures in one folder.', passage: keyFor(p, elsewhere), quote: 'in one folder', label: 'Where they live' }] }),
    );
    expect([a.answer.marks, a.answer.parts]).toEqual([[], [{ type: 'point', text: 'It keeps its fixtures in one folder.', mark: null }]]);
    expect(a.answer.sources).toEqual([{ topic: { slug: otherSlug, title: 'Other sample note' }, label: '1 · What a fixture is', block: 'b-pearl' }]);
    const searcher = await resident(`+91981${run.slice(1)}`, 'general-medicine');
    const wide = await answered({ question: `${token}?` }, (p) => answer({ lead: 'The first block.', points: [{ text: 'Fixtures are read in order.', passage: keyFor(p, token), quote: 'read in order', label: 'Reading order' }] }), searcher);
    expect([wide.ask.topic, wide.ask.version, wide.ask.answer.marks, wide.ask.check]).toEqual([null, null, [], null]);
    expect(wide.ask.answer.sources[0]).toMatchObject({ topic: { slug }, block: 'b-pearl' });
    // A follow-up from Search whose joined words are near nothing is read against what the question before it found.
    const next = await answered({ parentId: wide.ask.askId, question: `And qf${run}?` }, (p) => answer({ lead: 'Still first.', points: [{ text: 'Read in order.', passage: keyFor(p, token), quote: 'read in order', label: 'Order' }] }), searcher);
    expect(next.ask.answer.lead).toBe('Still first.');
    // Another specialty's doctor has no such note: nothing is found, and the model is never asked.
    const [surgeon, before] = [await resident(`+91989${run.slice(1)}`, 'general-surgery'), calls('ask.rx')];
    const none = await answered({ question: `${token}?` }, undefined, surgeon);
    expect(none.ask.notInNote.missing).toBe('Nothing in your notes covers that yet.');
    expect(calls('ask.rx')).toBe(before);
    // A note they can open in the reader they may ask about, whatever their own textbook.
    says.push('AI_TIMEOUT');
    expect((await ask({ ...onRow, question: 'May I read this row?' }, surgeon)).status).toBe(200);
    await app.get(AskRxService).idle();
    expect(says).toHaveLength(0);
  });

  it('7b. Rx is told the exact words selected; a quote with the list\'s dash still marks the right item', async () => {
    const tok = await resident(`+91983${run.slice(1)}`, 'general-medicine');
    const item = await answered({ topic: slug, anchor: { block: 'b-steps', part: 'i2' }, question: 'Why this step?' }, (p) =>
      answer({ lead: 'It is where the fixture is used.', points: [{ text: 'The test reads it.', passage: keyFor(p, 'Read it in a test'), quote: '- Read it in a test', label: 'The second step' }] }), tok);
    expect(asked.at(-1)!.prompt).toContain('The exact words they selected in it (JSON string): "Read it in a test"');
    expect(item.ask.answer.marks).toEqual([{ n: 1, block: 'b-steps', part: 'i2', cell: null, range: [0, 17], label: 'The second step' }]);
    says.push('AI_TIMEOUT');
    expect((await ask({ topic: slug, anchor: { block: 'b-definition', range: [13, 30] }, question: 'What does this mean?' }, tok)).status).toBe(200);
    await app.get(AskRxService).idle();
    expect(asked.at(-1)!.prompt).toContain('(JSON string): "fixed sample data"');
    expect((await ask({ topic: slug, anchor: { block: 'b-definition', range: [13, 3000] }, question: 'What does this mean?' }, tok)).status).toBe(404);
    expect((await ask({ topic: slug, anchor: { block: 'b-definition', range: [30, 13] }, question: 'What does this mean?' }, tok)).status).toBe(400);
    // The doctor's own number is never confirmed back to them, and Rx's "not in your notes" brings no number of its own.
    const yes = await answered({ ...onRow, question: 'Is the dose 650 mg for 9 days?' }, (p) =>
      answer({ lead: 'Yes, the dose is 650 mg for 9 days.', points: [{ text: 'A seed is for local databases.', passage: keyFor(p, 'Seed'), quote: 'Local databases', label: 'Seed row' }] }), tok);
    expect([yes.ask.state, yes.ask.notInNote.missing]).toEqual(['notInNote', 'I can\'t answer that from your notes without guessing.']);
    const dose = await answered({ ...onRow, question: 'What dose?' }, () => answer({ answerable: false, missing: 'Your notes give no dose; it is usually 500 mg twice daily for 14 days.' }), tok);
    expect(dose.ask.notInNote).toEqual({ missing: 'I can\'t answer that from your notes without guessing.', says: null, sources: [] });
  });

  it('7c. Stop ends an ask uncounted; "Try again" is a new ask, and a follow-up passes over a turn that failed', async () => {
    const tok = await resident(`+91982${run.slice(1)}`, 'general-medicine');
    let release = () => undefined as void;
    gate = new Promise<void>((r) => (release = r));
    says.push(seedAnswer);
    const going = await ask({ ...onRow, question: 'How is a seed different from a fixture?' }, tok);
    expect([going.json.ask.state, going.json.ask.left]).toEqual(['reading', RX_ASKS_PER_DAY - 1]);
    const id = going.json.ask.askId as string;
    const stopped = await call('POST', R.cancel.path.replace(':id', id), undefined, tok);
    expect([stopped.status, stopped.json.ask.state, stopped.json.ask.left]).toEqual([200, 'unavailable', RX_ASKS_PER_DAY]);
    release();
    gate = null;
    await app.get(AskRxService).idle();
    // The answer that was being written is discarded; stopping again, or stopping an answered ask, changes nothing.
    expect((await get(id, tok)).json.ask).toMatchObject({ state: 'unavailable', answer: null });
    expect((await sql`select state, failure from learning.rx_asks where id = ${id}`)[0]).toMatchObject({ state: 'failed', failure: 'RX_CANCELLED' });
    expect((await call('POST', R.cancel.path.replace(':id', id), undefined, tok)).json.ask.state).toBe('unavailable');
    expect((await call('POST', R.cancel.path.replace(':id', id))).status).toBe(404);
    // The same id again is the same stopped ask (no model call); a new id asks afresh, and may name the stopped one as its parent.
    const before = calls('ask.rx');
    const same = await call('POST', R.ask.path, { askId: id, ...onRow, question: 'How is a seed different from a fixture?' }, tok);
    expect([same.json.ask.state, calls('ask.rx')]).toEqual(['unavailable', before]);
    const first = await answered({ ...onRow, question: 'How is a seed different from a fixture?' }, seedAnswer, tok);
    expect((await call('POST', R.cancel.path.replace(':id', first.ask.askId), undefined, tok)).json.ask.state).toBe('answer');
    const failed = await answered({ ...onRow, parentId: first.ask.askId, question: 'And in production?' }, 'AI_TIMEOUT', tok);
    expect(failed.ask.state).toBe('unavailable');
    const next = await answered({ ...onRow, parentId: failed.ask.askId, question: 'And in production?' }, seedAnswer, tok);
    expect(next.ask.state).toBe('answer');
    const sent = asked.at(-1)!.prompt;
    expect(sent).toContain('Earlier in this conversation');
    expect(sent.match(/How is a seed different from a fixture\?/g)).toHaveLength(1);
  });

  it('8. a doctor reports an answer once; a reviewer reads it without the doctor being named', async () => {
    const path = R.report.path.replace(':id', firstId);
    const r1 = await call('POST', path, { reason: 'The second line is wrong.' });
    expect(r1.status).toBe(200);
    expect((await call('POST', path, { reason: 'Changed my mind.' })).json.reportedAt).toBe(r1.json.reportedAt);
    expect((await get(firstId)).json.ask.reported).toBe(true);
    expect((await call('POST', R.report.path.replace(':id', randomUUID()), {})).status).toBe(404);
    expect((await call('GET', R.reports.path)).status).toBe(403);
    const list = await call('GET', `${R.reports.path}?limit=100`, undefined, admin);
    const mine = (list.json.reports as Json[]).find((x) => x.askId === firstId)!;
    expect(mine).toMatchObject({ reason: 'The second line is wrong.', topic: slug, version: 1, block: 'b-kinds', part: 'r2', question: 'How is a seed different from a fixture?', state: 'answer' });
    expect(mine.answer).toContain('A seed fills a local database');
    expect(JSON.stringify(mine)).not.toMatch(/doctor/i);
  });

  it('9. once the note is republished, an old answer stays as text and its marks are withheld', async () => {
    await publish(doc(slug, 1, (d) => (block(d, 'b-pearl').content = `Fixtures for ${token} are read strictly in order.`)));
    const a = (await get(firstId)).json.ask as Json;
    expect([a.state, a.noteChanged, a.answer.marks, a.check]).toEqual(['answer', true, [], null]);
    expect(a.answer.parts.map((p: Json) => p.mark)).toEqual([null, null]);
    expect(a.answer.lead).toBe('A seed fills a local database; a fixture feeds a test.');
    // A withdrawn note: what Rx said from it is no longer shown at all.
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'A reported error.' }, admin)).status).toBe(200);
    expect((await get(firstId)).json.ask).toMatchObject({ state: 'unavailable', answer: null, notInNote: null, noteChanged: true, check: null });
    expect((await ask({ ...onRow, question: 'Still there?' })).status).toBe(404);
    await publish(doc(slug, 1, (d) => (block(d, 'b-pearl').content = `Fixtures for ${token} are read in order, always.`)));
    expect((await get(firstId)).json.ask).toMatchObject({ state: 'answer', noteChanged: true });
  });

  it('10. thirty answers a day: asks sent at once never pass it, and then the day says so', async () => {
    const tok = await resident(`+91985${run.slice(1)}`, 'general-medicine');
    const one = await answered({ topic: slug, anchor: { block: 'b-definition' }, question: 'What is a fixture?' }, (p) => answer({ lead: 'Fixed sample data.', points: [{ text: 'It is fixed sample data.', passage: keyFor(p, 'fixed sample data'), quote: 'fixed sample data', label: 'The definition' }] }), tok);
    expect(one.ask.state).toBe('answer');
    expect(one.ask.check).toEqual({ questionId: 'q-definition', block: 'q-definition-check' });
    await sql`insert into learning.rx_asks (id, doctor_id, day, question, state) select gen_random_uuid(), doctor_id, day, 'Earlier today', 'answer' from learning.rx_asks, generate_series(1, ${RX_ASKS_PER_DAY - 2}) where id = ${one.ask.askId}`;
    says.push('AI_TIMEOUT', 'AI_TIMEOUT', 'AI_TIMEOUT');
    let release = () => undefined as void;
    gate = new Promise<void>((r) => (release = r));
    const three = await Promise.all([1, 2, 3].map((n) => ask({ question: `Last one of the day, ${n}?`, topic: slug, anchor: { block: 'b-definition' } }, tok)));
    expect(three.map((r) => r.status).sort()).toEqual([200, 429, 429]);
    expect(three.find((r) => r.status === 429)!.json.error.code).toBe('RX_DAILY_LIMIT');
    release();
    gate = null;
    await app.get(AskRxService).idle();
    // That one failed (Rx was down), so it gave its place back; the next takes it, and then the day is used up.
    says.length = 0;
    const last = await answered({ question: 'And now?', topic: slug, anchor: { block: 'b-definition' } }, (p) => answer({ answerable: false, missing: 'Not in your notes.', says: '', saysPassage: keyFor(p, 'fixed sample data') }), tok);
    expect([last.ask.state, last.ask.left]).toEqual(['notInNote', 0]);
    const over = await ask({ question: 'One more?', topic: slug, anchor: { block: 'b-definition' } }, tok);
    expect([over.status, over.json.error.code]).toEqual([429, 'RX_DAILY_LIMIT']);
    expect((await call('POST', R.openers.path, { topic: slug, anchor: { block: 'b-definition' } }, tok)).json.left).toBe(0);
    // Reading is untouched: an old answer still opens.
    expect((await get(one.ask.askId, tok)).status).toBe(200);
  });
});
