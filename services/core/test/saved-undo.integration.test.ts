import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, SAVED_ITEMS_MAX, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SAVED, type Saved } from '../src/modules/learning/repository/saved';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `undo-book-${run}`;
const slug = `undo-topic-${run}`;
const TITLE = 'How a fixture note is built';

/** The fixture with an opening above its first section and a second section. */
const doc = (edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, book, order: 1, title: TITLE });
  d.blocks.splice(d.blocks.findIndex((b: Json) => b.id === 'b-cycle'), 0, { type: 'heading', id: 'h-use', level: 1, text: '2 · How a fixture is used' });
  d.blocks.unshift({ type: 'text', id: 'b-open', content: 'A note opens with a line before its first section.' });
  edit(d);
  return d;
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';
let me = '';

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
  const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.', ...extra }, admin);
  expect(p.status, JSON.stringify(p.json)).toBe(200);
};
const S = routes.saved;
const item = (id: string) => S.save.path.replace(':id', id);
const label = (id: string) => S.changeLabel.path.replace(':id', id);
const section = (block: string, more: Json = {}, id: string = randomUUID(), tok = doctor) => call('PUT', item(id), { topic: slug, kind: 'section', block, ...more }, tok);
const remove = (id: string, tok = doctor) => call('DELETE', item(id), undefined, tok);
const undo = (id: string, tok = doctor) => call('POST', S.restore.path.replace(':id', id), undefined, tok);
const list = async (tok = doctor) => (await call('GET', S.list.path, undefined, tok)).json;
const ids = async (tok = doctor) => (await list(tok)).items.map((i: Json) => i.id) as string[];
const code = (r: { json: Json }) => r.json.error?.code as string | undefined;
/** The doctor's rows as the table has them, removed ones too. */
const rows = (doctorId = me) => sql`select id, removed_at from learning.saved_items where doctor_id = ${doctorId}`;

const exam = randomUUID();
let what: Json; // the saved section "What a fixture is", with a label and a line
let use: Json; // "How a fixture is used"
let opening: Json;
let question: Json;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91961${run.slice(1)}`] });
  admin = await signIn(`+91961${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Undo Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Undo Textbook', edition: '1e', shortLabel: 'UN1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Undoing', pages: { from: 1, to: 50 } }, admin);
  await publish(doc());
  doctor = await signIn(`+91962${run.slice(1)}`);
  other = await signIn(`+91963${run.slice(1)}`);
  me = (await call('GET', '/v1/me')).json.id as string;
  expect((await call('POST', S.newLabel.path, { id: exam, name: 'Exam', colour: 'purple' })).status).toBe(200);
  what = (await section('b-kinds', { labelId: exam, line: 'for the viva' })).json.item;
  use = (await section('b-steps')).json.item;
  opening = (await section('b-open', { line: 'start here' })).json.item;
  question = (await call('PUT', item(randomUUID()), { topic: slug, kind: 'question', questionId: 'q-order', labelId: exam })).json.item;
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('Saved (R1-22): a remove can be undone, and the item is back as it was', () => {
  it('1. remove, then undo: the same item with its line, label and first-saved time, in its old place in the list', async () => {
    const before = await list();
    expect(before.items.map((i: Json) => i.id)).toEqual([question.id, opening.id, use.id, what.id]);
    expect((await remove(what.id)).json).toEqual({ removed: true });
    expect(await ids()).toEqual([question.id, opening.id, use.id]);
    const back = await undo(what.id);
    expect(back.status, JSON.stringify(back.json)).toBe(200);
    expect(back.json.item).toEqual(what);
    expect(back.json.item).toMatchObject({ line: 'for the viva', labelId: exam, state: 'ok', title: 'What a fixture is' });
    expect(await list()).toEqual(before);
    // A question comes back with where the doctor stands on it.
    await remove(question.id);
    expect((await undo(question.id)).json.item).toEqual(question);
    expect(await list()).toEqual(before);
  });

  it('2. undo twice is not an error; undo needs the signed-in doctor whose item it is', async () => {
    await remove(use.id);
    expect((await undo(use.id)).json.item).toEqual(use);
    expect((await undo(use.id)).json.item).toEqual(use);
    expect((await undo(use.id, '')).status).toBe(401);
    expect(code(await undo(randomUUID()))).toBe('NOT_FOUND');
    expect((await call('POST', S.restore.path.replace(':id', 'not-an-id'))).status).toBe(404);
    // Another doctor cannot bring it back, or see it, while it is removed.
    await remove(use.id);
    expect(code(await undo(use.id, other))).toBe('NOT_FOUND');
    expect(await ids(other)).toEqual([]);
    expect(await ids()).not.toContain(use.id);
    expect((await undo(use.id)).status).toBe(200);
  });

  it('3. a removed item is not listed, not counted, not changed and not searched; removing it again changes nothing', async () => {
    await remove(opening.id);
    expect(await ids()).toEqual([question.id, use.id, what.id]);
    expect(code(await call('PATCH', item(opening.id), { line: 'x' }))).toBe('NOT_FOUND');
    expect((await app.get<Saved>(SAVED).items(me)).map((i) => i.id)).not.toContain(opening.id);
    const at = (await rows()).find((r) => r.id === opening.id)!.removed_at as Date;
    expect((await remove(opening.id)).json).toEqual({ removed: true });
    expect((await rows()).find((r) => r.id === opening.id)!.removed_at).toEqual(at);
    // A remove of something that is not saved clears nothing: the undo is still there.
    expect((await remove(randomUUID())).json).toEqual({ removed: true });
    expect((await undo(opening.id)).json.item).toEqual(opening);
  });

  it('4. only the last remove can be undone: the item removed before it is gone for good', async () => {
    const a = (await section('b-definition', { line: 'first' }, randomUUID(), other)).json.item;
    const b = (await section('b-steps', { line: 'second' }, randomUUID(), other)).json.item;
    await remove(a.id, other);
    await remove(b.id, other);
    expect(code(await undo(a.id, other))).toBe('NOT_FOUND');
    expect((await undo(b.id, other)).json.item).toEqual(b);
    expect(await ids(other)).toEqual([b.id]);
    // One doctor's remove never clears another's: this doctor's undo is still there.
    await remove(use.id);
    await remove(b.id, other);
    expect((await undo(use.id)).json.item).toEqual(use);
    expect((await undo(b.id, other)).status).toBe(200);
    expect((await rows()).filter((r) => r.removed_at)).toEqual([]);
  });

  it('5. saving it again after a remove is a new save, at the top, without the old line; the old one cannot come back', async () => {
    await remove(what.id);
    const fresh = randomUUID();
    const again = (await section('b-definition', {}, fresh)).json.item;
    expect(again).toMatchObject({ id: fresh, anchor: 'h-what', line: null, labelId: null });
    expect(Date.parse(again.savedAt)).toBeGreaterThan(Date.parse(what.savedAt));
    expect((await ids())[0]).toBe(fresh);
    expect(code(await undo(what.id))).toBe('NOT_FOUND');
    expect((await rows()).map((r) => r.id)).not.toContain(what.id);
    // The removed item's own id sent again is a new save too: nothing of the removed one is carried.
    await call('PATCH', item(fresh), { line: 'kept until removed' });
    await remove(fresh);
    const same = (await section('b-kinds', {}, fresh)).json.item;
    expect(same).toMatchObject({ id: fresh, line: null, fromBlock: 'b-kinds' });
    expect(Date.parse(same.savedAt)).toBeGreaterThan(Date.parse(again.savedAt));
    expect((await undo(fresh)).json.item).toEqual(same); // a late undo of that id answers the new save, not the old line
    // A removed item keeps its id: sent for something else it is refused, and the undo is still there.
    await remove(fresh);
    expect(code(await section('b-steps', {}, fresh))).toBe('CONFLICT');
    expect(code(await section('b-kinds', { labelId: randomUUID() }, fresh))).toBe('VALIDATION_FAILED');
    expect((await undo(fresh)).json.item).toEqual(same);
    what = (await call('PATCH', item(fresh), { labelId: exam, line: 'for the viva' })).json.item;
  });

  it('6. a label deleted while its item is removed: the item comes back unlabelled, and under the label once that is undone', async () => {
    await remove(what.id);
    expect((await call('DELETE', label(exam))).status).toBe(200);
    expect((await undo(what.id)).json.item).toMatchObject({ id: what.id, labelId: null, line: 'for the viva' });
    expect((await call('POST', S.restoreLabel.path.replace(':id', exam))).status).toBe(200);
    expect((await list()).items.find((i: Json) => i.id === what.id)).toEqual(what);
  });

  it('7. what the note no longer has comes back too, with its saved words; so does an item of a withdrawn note', async () => {
    await publish(doc((d) => (d.blocks = d.blocks.filter((b: Json) => b.id !== 'h-use'))), { acceptRemovedBlockIds: ['h-use'] });
    const gone = (await list()).items.find((i: Json) => i.id === use.id);
    expect(gone).toMatchObject({ state: 'changed', title: 'How a fixture is used' });
    await call('PATCH', item(use.id), { line: 'my own words', labelId: exam });
    await remove(use.id);
    expect(code(await section('b-steps', {}, use.id))).toBe('CONFLICT'); // its section is no more: a second save is no undo
    const back = (await undo(use.id)).json.item;
    expect(back).toEqual({ ...gone, line: 'my own words', labelId: exam });
    expect((await list()).items.find((i: Json) => i.id === use.id)).toEqual(back);
    await remove(opening.id);
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'A reported error.' }, admin)).status).toBe(200);
    expect((await undo(opening.id)).json.item).toMatchObject({ id: opening.id, state: 'changed', title: TITLE, line: 'start here', savedAt: opening.savedAt });
    expect(await list()).toMatchObject({ items: [], hidden: 4 });
    await publish(doc());
    expect(await ids()).toEqual([what.id, question.id, opening.id, use.id]); // `what` was saved anew in step 5
  });

  it(`8. an undo at ${SAVED_ITEMS_MAX} saved is told so, and works once there is room`, async () => {
    const tok = await signIn(`+91964${run.slice(1)}`);
    const id = (await call('GET', '/v1/me', undefined, tok)).json.id as string;
    await sql`insert into learning.saved_items (id, doctor_id, kind, topic_slug, anchor_id, topic_title, title, topic_version)
      select gen_random_uuid(), ${id}, 'question', ${slug}, 'q-old-' || n, 'A note', 'A question', 1 from generate_series(1, ${SAVED_ITEMS_MAX - 1}) as n`;
    const last = (await section('b-open', {}, randomUUID(), tok)).json.item;
    expect(code(await section('b-steps', {}, randomUUID(), tok))).toBe('SAVED_LIMIT');
    await remove(last.id, tok);
    expect((await section('b-steps', {}, randomUUID(), tok)).status).toBe(200); // the removed one takes no room
    expect(code(await undo(last.id, tok))).toBe('SAVED_LIMIT');
    // Saving the removed one again is refused at the limit too, and that refusal does not end the undo.
    expect(code(await section('b-open', {}, randomUUID(), tok))).toBe('SAVED_LIMIT');
    expect((await rows(id)).filter((r) => r.removed_at).map((r) => r.id)).toEqual([last.id]);
    expect((await list(tok)).items).toHaveLength(SAVED_ITEMS_MAX);
    // Room is made without a remove (which would end the undo): one item's note is no longer live, so it does not count.
    await sql`update learning.saved_items set topic_slug = ${`gone-${run}`} where doctor_id = ${id} and anchor_id = 'q-old-1'`;
    expect((await undo(last.id, tok)).json.item).toEqual(last);
    expect(await list(tok)).toMatchObject({ hidden: 1 });
    expect((await list(tok)).items).toHaveLength(SAVED_ITEMS_MAX);
  });

  it('9. an undo works for a day: what was removed longer ago is gone for good at the doctor\u2019s next write', async () => {
    await remove(use.id);
    await sql`update learning.saved_items set removed_at = now() - interval '23 hours' where id = ${use.id}`;
    expect((await undo(use.id)).json.item).toMatchObject({ id: use.id });
    await remove(use.id);
    await sql`update learning.saved_items set removed_at = now() - interval '25 hours' where id = ${use.id}`;
    expect(await ids(other)).toBeDefined(); // a read, or another doctor's write, clears nothing
    expect((await rows()).map((r) => r.id)).toContain(use.id);
    expect(code(await undo(use.id))).toBe('NOT_FOUND');
    expect((await rows()).map((r) => r.id)).not.toContain(use.id);
    // Any write of the doctor clears it, a label's too.
    await remove(opening.id);
    await sql`update learning.saved_items set removed_at = now() - interval '2 days' where id = ${opening.id}`;
    expect((await call('PATCH', label(exam), { colour: 'teal' })).status).toBe(200);
    expect((await rows()).map((r) => r.id)).toContain(opening.id); // a rename or recolour takes no lock: not a clearing write
    expect((await call('PATCH', item(what.id), { line: 'still mine' })).status).toBe(200);
    expect((await rows()).map((r) => r.id)).not.toContain(opening.id);
  });

  it('10. an undo that meets a save again or another remove ends as one or the other, never an error', async () => {
    const repo = app.get<Saved>(SAVED);
    const who = (await call('GET', '/v1/me', undefined, other)).json.id as string;
    const base = { doctorId: who, kind: 'section' as const, topicSlug: slug, anchorId: 'h-what', fromBlock: 'b-kinds', topicTitle: TITLE, title: 'What a fixture is', line: null, labelId: null, topicVersion: 1 };
    await sql`delete from learning.saved_items where doctor_id = ${who}`;
    const ends = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const [id, next, bystander] = [randomUUID(), randomUUID(), randomUUID()];
      await repo.save({ ...base, id }, SAVED_ITEMS_MAX, new Date());
      await repo.save({ ...base, id: bystander, anchorId: 'h-use', title: 'How a fixture is used' }, SAVED_ITEMS_MAX, new Date());
      await repo.remove(id, who, new Date());
      const [back, met] = await Promise.all([repo.restore(id, who, SAVED_ITEMS_MAX), i % 2 ? repo.save({ ...base, id: next, line: 'again' }, SAVED_ITEMS_MAX, new Date()) : repo.remove(bystander, who, new Date())]);
      ends.add(`${i % 2 ? 'save' : 'remove'}:${back.kind}`);
      const now = await rows(who);
      const keptIds = now.filter((r) => !r.removed_at).map((r) => r.id).sort();
      const removedIds = now.filter((r) => r.removed_at).map((r) => r.id);
      if (met) {
        // The undo first: the save again lands on the item that came back. The save first: the removed one is gone, the undo finds nothing.
        expect(met).toMatchObject({ kind: 'saved', item: { id: back.kind === 'restored' ? id : next, line: 'again' } });
        expect([keptIds, removedIds]).toEqual([[bystander, back.kind === 'restored' ? id : next].sort(), []]);
      } else {
        // The other remove always ends as the one removed row; the first item is back only if its undo came first.
        expect([keptIds, removedIds]).toEqual([back.kind === 'restored' ? [id] : [], [bystander]]);
      }
      await sql`delete from learning.saved_items where doctor_id = ${who}`;
    }
    expect([...ends].every((k) => /^(save|remove):(restored|absent)$/.test(k))).toBe(true);
  });
});
