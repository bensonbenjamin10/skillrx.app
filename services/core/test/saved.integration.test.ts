import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, SAVED_ITEMS_MAX, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SAVED, type Saved } from '../src/modules/learning/repository/saved';
import { SAVED_WRITES_PER_MINUTE } from '../src/modules/learning/service/saved.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `saved-book-${run}`;
const slug = `saved-topic-${run}`;
const otherSlug = `saved-other-${run}`;
const TITLE = 'How a fixture note is built';
const heading = (id: string, level: 1 | 2, text: string): Json => ({ type: 'heading', id, level, text });

/** The fixture with an opening above its first section, a second section, and a sub-heading inside that one. */
const doc = (s: string, order: number, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug: s, book, order, title: s === slug ? TITLE : 'Other sample note' });
  const at = (id: string) => d.blocks.findIndex((b: Json) => b.id === id);
  d.blocks.splice(at('b-cycle'), 0, heading('h-use', 1, '2 · How a fixture is used'));
  d.blocks.splice(at('b-steps'), 0, heading('h-order', 2, 'The order of reading'));
  d.blocks.unshift({ type: 'text', id: 'b-open', content: 'A note opens with a line before its first section.' });
  edit(d);
  return d;
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';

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
const S = routes.saved;
const item = (id: string) => S.save.path.replace(':id', id);
const label = (id: string) => S.changeLabel.path.replace(':id', id);
const save = (body: Json, id: string = randomUUID(), tok = doctor) => call('PUT', item(id), { topic: slug, ...body }, tok);
const section = (block: string, more: Json = {}, id?: string, tok = doctor) => save({ kind: 'section', block, ...more }, id, tok);
const list = async (tok = doctor) => (await call('GET', S.list.path, undefined, tok)).json;
const newLabel = (name: string, colour = 'purple', id: string = randomUUID(), tok = doctor) => call('POST', S.newLabel.path, { id, name, colour }, tok);
const code = (r: { json: Json }) => r.json.error?.code as string | undefined;
const answer = (b: Json) => call('POST', `/v1/learning/topics/${slug}/attempts`, { attemptId: randomUUID(), confidence: 'sure', ...b });
const standing = async () => (await list()).items.find((i: Json) => i.kind === 'question').standing as string;

const exam = randomUUID();
const ward = randomUUID();
let use = ''; // the saved section "How a fixture is used"
let opening = '';
let question = '';

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91976${run.slice(1)}`] });
  admin = await signIn(`+91976${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Saved Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Saved Textbook', edition: '1e', shortLabel: 'SV1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Saving', pages: { from: 1, to: 50 } }, admin);
  await publish(doc(slug, 1));
  await publish(doc(otherSlug, 2));
  doctor = await signIn(`+91977${run.slice(1)}`);
  other = await signIn(`+91978${run.slice(1)}`);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('Saved and labels (R1-22): a doctor saves a section or a question, labels it, and finds it again', () => {
  it('1. nothing saved yet; a save needs a signed-in doctor, a live note and something that is in it', async () => {
    expect(await list()).toEqual({ items: [], labels: [], hidden: 0, limits: { labels: 4, items: 300 } });
    expect((await call('GET', S.list.path, undefined, '')).status).toBe(401);
    expect((await section('b-steps', {}, randomUUID(), '')).status).toBe(401);
    expect(code(await save({ kind: 'section', block: 'b-steps', topic: `none-${run}` }))).toBe('NOT_FOUND');
    expect(code(await section('b-missing'))).toBe('VALIDATION_FAILED');
    expect(code(await save({ kind: 'question', questionId: 'q-missing' }))).toBe('NOT_FOUND');
    expect((await save({ kind: 'section', block: 'b-steps', questionId: 'q-order' })).status).toBe(400);
    expect((await save({ kind: 'question', block: 'b-steps' })).status).toBe(400);
    expect((await section('b-steps', { line: 'x'.repeat(81) })).status).toBe(400);
    expect((await section('b-steps', { line: 'a\u0000b' })).status).toBe(400);
    expect((await section('b-steps', { line: 'two\nlines' })).status).toBe(400);
    expect((await newLabel('Ex\u0000am')).status).toBe(400);
    expect(code(await section('b-steps', { labelId: randomUUID() }))).toBe('VALIDATION_FAILED');
    expect((await list()).items).toEqual([]);
  });

  it('2. makes a label, renames and recolours it; the same send twice makes one label', async () => {
    const made = await newLabel('  Exam  ', 'purple', exam);
    expect(made.json).toEqual({ label: { id: exam, name: 'Exam', colour: 'purple' } });
    expect((await newLabel('Something else', 'teal', exam)).json.label).toEqual({ id: exam, name: 'Exam', colour: 'purple' });
    expect((await call('PATCH', label(exam), { name: 'Exit exam', colour: 'amber' })).json.label).toEqual({ id: exam, name: 'Exit exam', colour: 'amber' });
    expect((await call('PATCH', label(exam), {})).status).toBe(400);
    expect((await call('PATCH', label(exam), { name: '   ' })).status).toBe(400);
    expect((await newLabel('x'.repeat(25))).status).toBe(400);
    expect((await newLabel('Pink', 'pink')).status).toBe(400);
    expect(code(await call('PATCH', label(randomUUID()), { name: 'Nobody' }))).toBe('NOT_FOUND');
    expect((await list()).labels).toEqual([{ id: exam, name: 'Exit exam', colour: 'amber' }]);
  });

  it('3. saves a section from any block in it, the opening, and a question', async () => {
    const s = await section('b-steps', { labelId: exam, line: '  for the viva ' });
    expect(s.status, JSON.stringify(s.json)).toBe(200);
    use = s.json.item.id;
    expect(s.json.item).toMatchObject({ kind: 'section', topic: { slug, title: TITLE }, anchor: 'h-use', fromBlock: 'b-steps', title: 'How a fixture is used', line: 'for the viva', labelId: exam, state: 'ok', standing: null });
    // An id sent in upper case is the same id, and comes back as the database keeps it.
    const sent = randomUUID().toUpperCase();
    const o = await section('b-open', {}, sent);
    opening = o.json.item.id;
    expect(opening).toBe(sent.toLowerCase());
    expect((await section('b-open', {}, sent)).json.item.id).toBe(opening);
    expect(o.json.item).toMatchObject({ anchor: '', fromBlock: 'b-open', title: TITLE, line: null, labelId: null, state: 'ok' });
    const q = await save({ kind: 'question', questionId: 'q-order', labelId: exam });
    question = q.json.item.id;
    expect(q.json.item).toMatchObject({ kind: 'question', anchor: 'q-order', fromBlock: null, title: 'Which block does a test read first?', standing: 'notTried', labelId: exam });
    expect((await list()).items.map((i: Json) => i.id)).toEqual([question, opening, use]);
  });

  it('4. saving it again changes its label, line and block and keeps its id and day; an id is never moved to something else', async () => {
    const before = (await list()).items.find((i: Json) => i.id === use);
    const again = await section('h-order', { line: 'again' });
    expect(again.json.item).toMatchObject({ id: use, fromBlock: 'h-order', line: 'again', labelId: null, savedAt: before.savedAt });
    expect((await section('b-cycle', { labelId: exam, line: 'for the viva' }, use)).json.item).toMatchObject({ id: use, fromBlock: 'b-cycle', labelId: exam });
    expect(code(await section('b-definition', {}, use))).toBe('CONFLICT');
    expect(code(await save({ kind: 'question', questionId: 'q-order' }, use))).toBe('CONFLICT');
    expect((await list()).items).toHaveLength(3);
  });

  it('5. changes the label or the line of a saved item', async () => {
    const p = item(use);
    expect((await call('PATCH', p, { line: 'Read before rounds' })).json.item).toMatchObject({ id: use, line: 'Read before rounds', labelId: exam });
    expect((await call('PATCH', p, { labelId: null })).json.item).toMatchObject({ line: 'Read before rounds', labelId: null });
    expect((await call('PATCH', p, { labelId: exam, line: '  ' })).json.item).toMatchObject({ line: null, labelId: exam });
    expect((await call('PATCH', p, {})).status).toBe(400);
    expect(code(await call('PATCH', p, { labelId: randomUUID() }))).toBe('VALIDATION_FAILED');
    expect(code(await call('PATCH', item(randomUUID()), { line: 'x' }))).toBe('NOT_FOUND');
  });

  it('6. another doctor sees none of it and can change none of it', async () => {
    expect(await list(other)).toMatchObject({ items: [], labels: [] });
    expect(code(await call('PATCH', item(use), { line: 'mine now' }, other))).toBe('NOT_FOUND');
    expect(code(await section('b-steps', {}, use, other))).toBe('CONFLICT');
    expect(code(await section('b-steps', { labelId: exam }, randomUUID(), other))).toBe('VALIDATION_FAILED');
    expect(code(await newLabel('Exam', 'purple', exam, other))).toBe('CONFLICT');
    expect(code(await call('PATCH', label(exam), { name: 'Taken' }, other))).toBe('NOT_FOUND');
    expect(code(await call('POST', S.restoreLabel.path.replace(':id', exam), undefined, other))).toBe('NOT_FOUND');
    expect((await call('DELETE', label(exam), undefined, other)).json).toEqual({ removed: true });
    expect((await call('DELETE', item(use), undefined, other)).json).toEqual({ removed: true });
    const mine = await list();
    expect(mine.labels).toEqual([{ id: exam, name: 'Exit exam', colour: 'amber' }]);
    expect(mine.items.find((i: Json) => i.id === use)).toMatchObject({ labelId: exam, line: null });
    // The same section saved by the other doctor is their own item.
    const theirs = (await section('b-steps', {}, randomUUID(), other)).json.item;
    expect(code(await call('PATCH', item(theirs.id), { labelId: exam }, other))).toBe('VALIDATION_FAILED');
    expect((await list(other)).items).toMatchObject([{ id: theirs.id, labelId: null }]);
  });

  it('7. a saved question shows where the doctor stands: the latest counted answer, never a practice one', async () => {
    expect((await answer({ questionId: 'q-order', phase: 'warmup', chosen: 'B' })).json.attempt).toMatchObject({ counted: true, correct: false });
    expect(await standing()).toBe('wrong');
    expect((await answer({ questionId: 'q-order', phase: 'note', chosen: 'A' })).json.attempt).toMatchObject({ counted: true, correct: true });
    expect(await standing()).toBe('right');
    expect((await answer({ questionId: 'q-order', phase: 'note', chosen: 'C' })).json.attempt).toMatchObject({ counted: false, correct: false });
    expect(await standing()).toBe('right');
    // "Latest" is by when the answer was given (the margin marks' rule): one given earlier and sent later does not win.
    await save({ kind: 'question', questionId: 'q-order' }, randomUUID(), other);
    const theirs = (b: Json) => call('POST', `/v1/learning/topics/${slug}/attempts`, { attemptId: randomUUID(), confidence: 'sure', questionId: 'q-order', ...b }, other);
    expect((await theirs({ phase: 'note', chosen: 'A' })).json.attempt).toMatchObject({ counted: true, correct: true });
    expect((await theirs({ phase: 'warmup', chosen: 'B', answeredAt: new Date(Date.now() - 3_600_000).toISOString() })).json.attempt).toMatchObject({ counted: true, correct: false });
    expect((await list(other)).items.find((i: Json) => i.kind === 'question').standing).toBe('right');
    expect((await call('DELETE', item((await list(other)).items.find((i: Json) => i.kind === 'question').id), undefined, other)).status).toBe(200);
  });

  it('8. deleting a label leaves what was in it saved; undo brings the label back onto it', async () => {
    const restore = (id: string) => call('POST', S.restoreLabel.path.replace(':id', id));
    const labelled = async () => (await list()).items.filter((i: Json) => i.labelId === exam).length;
    expect(await labelled()).toBe(2);
    expect((await call('DELETE', label(exam))).json).toEqual({ removed: true });
    expect((await call('DELETE', label(exam))).json).toEqual({ removed: true });
    expect(await list()).toMatchObject({ labels: [], items: [{ labelId: null }, { labelId: null }, { labelId: null }] });
    expect(code(await section('b-steps', { labelId: exam }))).toBe('VALIDATION_FAILED');
    expect(code(await newLabel('Exam', 'purple', exam))).toBe('CONFLICT');
    expect(code(await call('PATCH', label(exam), { name: 'Back?' }))).toBe('NOT_FOUND');
    expect(code(await call('PATCH', item(use), { labelId: exam }))).toBe('VALIDATION_FAILED');
    // Changed or saved again as it shows (no label) while its label is deleted: the label stays underneath for the undo.
    expect((await call('PATCH', item(use), { labelId: null, line: 'edited meanwhile' })).json.item).toMatchObject({ labelId: null, line: 'edited meanwhile' });
    expect((await save({ kind: 'question', questionId: 'q-order' }, question)).json.item).toMatchObject({ id: question, labelId: null });
    expect((await restore(exam)).json.label).toEqual({ id: exam, name: 'Exit exam', colour: 'amber' });
    expect((await restore(exam)).status).toBe(200);
    expect(await labelled()).toBe(2);
    // Only the last delete can be undone: deleting a second label lets the first one go for good.
    await newLabel('Ward', 'blue', ward);
    await call('DELETE', label(exam));
    await call('DELETE', label(ward));
    expect(code(await restore(exam))).toBe('NOT_FOUND');
    expect((await restore(ward)).json.label).toMatchObject({ id: ward, name: 'Ward' });
    expect(await list()).toMatchObject({ labels: [{ id: ward }], items: [{ labelId: null }, { labelId: null }, { labelId: null }] });
    expect(Number((await sql`select count(*)::int as n from learning.saved_items where label_id = ${exam}`)[0]!.n)).toBe(0);
  });

  it('9. four labels at most, also for sends made at once and for an undo', async () => {
    await newLabel('Two', 'teal');
    await newLabel('Three', 'amber');
    const sent = await Promise.all([newLabel('Four'), newLabel('Five'), newLabel('Six')]);
    expect(sent.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    expect(sent.filter((r) => r.status === 409).map(code)).toEqual(['LABEL_LIMIT', 'LABEL_LIMIT']);
    expect((await list()).labels).toHaveLength(4);
    await call('DELETE', label(ward));
    expect((await newLabel('Seven')).status).toBe(200);
    expect(code(await call('POST', S.restoreLabel.path.replace(':id', ward)))).toBe('LABEL_LIMIT');
  });

  it(`10. ${SAVED_ITEMS_MAX} saved items at most, also for saves made at once; what is in a note that is not live does not count`, async () => {
    const tok = await signIn(`+91979${run.slice(1)}`);
    const me = (await call('GET', '/v1/me', undefined, tok)).json.id as string;
    const seed = (topic: string, n: number) => sql`insert into learning.saved_items (id, doctor_id, kind, topic_slug, anchor_id, topic_title, title, topic_version)
      select gen_random_uuid(), ${me}, 'question', ${topic}, 'q-old-' || n, 'A note', 'A question', 1 from generate_series(1, ${n}) as n`;
    await seed(slug, SAVED_ITEMS_MAX - 1);
    const sent = await Promise.all([section('b-steps', {}, randomUUID(), tok), section('b-definition', {}, randomUUID(), tok), section('b-open', {}, randomUUID(), tok)]);
    expect(sent.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    expect(sent.filter((r) => r.status === 409).map(code)).toEqual(['SAVED_LIMIT', 'SAVED_LIMIT']);
    // What is already saved can still be saved again and changed at the limit; removing one makes room.
    const kept = sent.find((r) => r.status === 200)!.json.item;
    expect((await call('PUT', item(randomUUID()), { topic: slug, kind: 'section', block: kept.fromBlock, line: 'still here' }, tok)).json.item).toMatchObject({ id: kept.id, line: 'still here' });
    expect((await call('DELETE', item(kept.id), undefined, tok)).json).toEqual({ removed: true });
    expect((await section('b-definition', {}, randomUUID(), tok)).status).toBe(200);
    // Items of a note that is not live are kept and not listed; the doctor cannot remove them, so they take no room.
    await seed(`gone-${run}`, 7);
    expect(await list(tok)).toMatchObject({ hidden: 7 });
    expect((await list(tok)).items).toHaveLength(SAVED_ITEMS_MAX);
    expect(code(await section('b-open', {}, randomUUID(), tok))).toBe('SAVED_LIMIT');
    expect((await call('DELETE', item((await list(tok)).items[0].id), undefined, tok)).status).toBe(200);
    expect((await section('b-open', {}, randomUUID(), tok)).status).toBe(200);
    expect(code(await section('b-steps', {}, randomUUID(), tok))).toBe('SAVED_LIMIT');
  });

  it('11. a new version of the note: live words are shown, and what the note no longer has reads as changed with its saved words', async () => {
    await publish(
      doc(slug, 1, (d) => {
        d.blocks = d.blocks.filter((b: Json) => b.id !== 'h-use' && b.id !== 'h-order');
        d.blocks.find((b: Json) => b.id === 'h-what').text = '1 · What a fixture really is';
        d.questions.find((q: Json) => q.id === 'q-order').stem = 'Which block is read first?';
        d.questions.find((q: Json) => q.id === 'q-definition').stem = `${'A long stem of many words '.repeat(14)}ends here?`;
      }),
      { acceptRemovedBlockIds: ['h-use', 'h-order'] },
    );
    const what = (await section('b-kinds')).json.item;
    expect(what).toMatchObject({ anchor: 'h-what', title: 'What a fixture really is', state: 'ok' });
    const now = (await list()).items;
    expect(now.find((i: Json) => i.id === use)).toMatchObject({ state: 'changed', title: 'How a fixture is used', anchor: 'h-use', fromBlock: 'b-cycle' });
    expect(now.find((i: Json) => i.id === question)).toMatchObject({ state: 'ok', title: 'Which block is read first?', standing: 'right' });
    expect(now.find((i: Json) => i.id === opening)).toMatchObject({ state: 'ok', title: TITLE });
    // Saved from where it was: the block now sits in the first section, which is already saved.
    expect((await section('b-cycle')).json.item).toMatchObject({ id: what.id, fromBlock: 'b-cycle' });
    // A long stem is kept as a title of at most 300 characters, cut on a word.
    const long = (await save({ kind: 'question', questionId: 'q-definition' })).json.item;
    const stem = `${'A long stem of many words '.repeat(14)}ends here?`;
    expect(long.title.endsWith('…') && stem.startsWith(`${long.title.slice(0, -1)} `)).toBe(true);
    expect(long.title.length).toBeGreaterThan(280);
    expect(long.title.length).toBeLessThanOrEqual(300);
    expect((await call('DELETE', item(long.id))).status).toBe(200);
  });

  it('12. a withdrawn note: its items are kept and left out, and are back when the note is live again', async () => {
    const elsewhere = (await save({ kind: 'section', block: 'b-kinds', topic: otherSlug })).json.item;
    expect(elsewhere).toMatchObject({ topic: { slug: otherSlug, title: 'Other sample note' }, title: 'What a fixture is' });
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'A reported error.' }, admin)).status).toBe(200);
    expect(await list()).toMatchObject({ items: [{ id: elsewhere.id }], hidden: 4 });
    expect(code(await section('b-kinds'))).toBe('NOT_FOUND');
    // A change sent from a screen that still shows it is taken, and answered with its saved words.
    expect((await call('PATCH', item(opening), { line: 'kept' })).json.item).toMatchObject({ id: opening, state: 'changed', title: TITLE, line: 'kept' });
    await publish(doc(slug, 1));
    const { items: back, hidden } = await list();
    expect([back.length, hidden]).toEqual([5, 0]);
    expect(back.find((i: Json) => i.id === use)).toMatchObject({ state: 'ok', title: 'How a fixture is used' });
    expect(back.find((i: Json) => i.id === opening)).toMatchObject({ state: 'ok', line: 'kept' });
  });

  it('13. a heading that becomes a sub-heading is a section no more; a draft is never shown', async () => {
    await publish(doc(slug, 1, (d) => (d.blocks.find((b: Json) => b.id === 'h-use').level = 2)));
    expect((await list()).items.find((i: Json) => i.id === use)).toMatchObject({ state: 'changed', title: 'How a fixture is used', anchor: 'h-use' });
    // Its id stays with what it was saved for: saving from the same block now lands on the section above, under that one's id.
    expect(code(await section('b-cycle', {}, use))).toBe('CONFLICT');
    const above = (await list()).items.find((i: Json) => i.anchor === 'h-what' && i.topic.slug === slug);
    expect((await section('b-cycle')).json.item).toMatchObject({ id: above.id, anchor: 'h-what', state: 'ok' });
    // A draft's words reach no one: the list and a save keep the live ones.
    const draft = await call('POST', `${A}/import`, doc(slug, 1, (d) => (d.blocks.find((b: Json) => b.id === 'h-what').text = '1 · Draft words only')), admin);
    expect(draft.status).toBe(200);
    expect((await list()).items.find((i: Json) => i.id === above.id).title).toBe('What a fixture is');
    expect((await section('b-kinds')).json.item.title).toBe('What a fixture is');
  });

  it('14. two doctors who send the same new id at once: one has it, the other is told', async () => {
    const [a, b] = await Promise.all([signIn(`+91974${run.slice(1)}`), signIn(`+91973${run.slice(1)}`)]);
    for (let i = 0; i < 5; i++) {
      const id = randomUUID();
      const items = await Promise.all([section('b-steps', {}, id, a), section('b-open', {}, id, b)]);
      expect(items.map((r) => r.status).sort()).toEqual([200, 409]);
      expect(code(items.find((r) => r.status === 409)!)).toBe('CONFLICT');
      const labels = await Promise.all([newLabel('A', 'teal', id, a), newLabel('B', 'blue', id, b)]);
      expect(labels.map((r) => r.status).sort()).toEqual([200, 409]);
      expect((await list(a)).items.length + (await list(b)).items.length).toBe(1);
      await Promise.all([call('DELETE', item(id), undefined, a), call('DELETE', item(id), undefined, b), call('DELETE', label(id), undefined, a), call('DELETE', label(id), undefined, b)]);
    }
    expect((await list(a)).items.length + (await list(b)).items.length).toBe(0);
  });

  it('15. removes a saved item; removing it twice is not an error', async () => {
    expect((await call('DELETE', item(use))).json).toEqual({ removed: true });
    expect((await call('DELETE', item(use))).json).toEqual({ removed: true });
    expect((await list()).items.map((i: Json) => i.id)).not.toContain(use);
    expect((await list(other)).items).toHaveLength(1);
  });

  it('16. a change or a save again that meets a remove of the same item ends as one or the other, never an error', async () => {
    const repo = app.get<Saved>(SAVED);
    const me = (await call('GET', '/v1/me', undefined, other)).json.id as string;
    const base = { doctorId: me, kind: 'section' as const, topicSlug: slug, anchorId: 'h-what', fromBlock: 'b-kinds', topicTitle: TITLE, title: 'What a fixture is', line: null, labelId: null, topicVersion: 1 };
    const ends = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const id = randomUUID();
      await repo.save({ ...base, id }, SAVED_ITEMS_MAX, new Date());
      const [write] = await Promise.all([i % 2 ? repo.change(id, me, { line: 'x' }, new Date()) : repo.save({ ...base, id, line: 'again' }, SAVED_ITEMS_MAX, new Date()), repo.remove(id, me, new Date())]);
      ends.add(write.kind);
      await repo.remove(id, me, new Date());
    }
    expect([...ends].every((k) => ['changed', 'absent', 'saved'].includes(k))).toBe(true);
    expect((await list(other)).items).toHaveLength(1);
  });

  it('17. a runaway app is slowed: a minute takes only so many changes', async () => {
    const tok = await signIn(`+91975${run.slice(1)}`);
    const sent = await Promise.all(Array.from({ length: SAVED_WRITES_PER_MINUTE + 1 }, () => call('DELETE', item(randomUUID()), undefined, tok)));
    expect(sent.filter((r) => r.status === 200)).toHaveLength(SAVED_WRITES_PER_MINUTE);
    expect(sent.filter((r) => r.status === 429).map(code)).toEqual(['RATE_LIMITED']);
    expect((await list(tok)).items).toEqual([]);
  });
});
