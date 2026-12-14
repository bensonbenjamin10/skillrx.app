import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, SECTION_NOTES_PER_TOPIC_MAX, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SectionNotesService } from '../src/modules/learning/service/section-notes.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'PUT' | 'PATCH' | 'POST';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `notes-book-${run}`;
const slug = `notes-topic-${run}`;
/** The fixture with a second section ("h-more") before the cycle; `more` is that heading's words. */
const doc = (more = '2 · More on fixtures'): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, book, order: 1 });
  const at = d.blocks.findIndex((b: Json) => b.id === 'b-cycle');
  d.blocks.splice(at, 0, { type: 'heading', id: 'h-more', level: 1, text: more, minutes: 3, page: { from: 12 } });
  return d;
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
const asha = { tok: '', id: '' };

const call = async (method: Method, path: string, body?: unknown, tok = asha.tok) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  return { status: res.statusCode, json: (res.body ? res.json() : null) as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json;
  return { tok: s.accessToken as string, id: s.doctor.id as string };
};
const A = '/v1/admin/content';
const publish = async (d: Json) => {
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.' }, admin)).status).toBe(200);
};
const N = routes.notes;
const code = (r: { json: Json }) => r.json?.error?.code as string | undefined;
const list = (tok = asha.tok, topic = slug) => call('GET', N.list.path.replace(':slug', topic), undefined, tok);
const texts = async () => ((await list()).json.notes as Json[]).map((n) => `${n.section}:${n.text}`);
const put = (id: string, body: Json, tok = asha.tok) => call('PUT', N.put.path.replace(':id', id), body, tok);
const note = (section: string, text: string, step: number, version = 1) => ({ topic: slug, version, section, text, step });

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91962${run.slice(1)}`] });
  admin = (await signIn(`+91962${run.slice(1)}`)).tok;
  await call('PATCH', '/v1/me', { displayName: 'Notes Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Notes Textbook', edition: '1e', shortLabel: 'NT1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Writing', pages: { from: 1, to: 50 } }, admin);
  await publish(doc());
  Object.assign(asha, await signIn(`+91963${run.slice(1)}`));
});
afterAll(async () => {
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug = ${slug}`;
  await app?.close();
  await sql?.end();
});

describe('Typed notes (R1-24c): a doctor writes a note on a section, edits it, deletes it with Undo, and finds it after the note changes', () => {
  const [a, b, c] = [randomUUID(), randomUUID(), randomUUID()];

  it('1. nothing yet; a signed-in doctor and a live note', async () => {
    expect((await list()).json).toEqual({ topic: slug, liveVersion: 1, notes: [], limit: SECTION_NOTES_PER_TOPIC_MAX });
    expect((await list('')).status).toBe(401);
    expect(code(await list(asha.tok, `none-${run}`))).toBe('NOT_FOUND');
    expect(code(await put(randomUUID(), { ...note('h-what', 'x', 1), topic: `none-${run}` }))).toBe('NOT_FOUND');
  });

  it('2. notes on two sections and before the first: listed in the note’s order of sections, each fitting', async () => {
    const r = await put(a, note('h-more', 'Ask about the cycle.', 1));
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ deleted: false, note: { id: a, section: 'h-more', text: 'Ask about the cycle.', step: 1, version: 1, fits: true } });
    await put(b, note('h-what', '  Definition first.  ', 1));
    await put(c, note('', 'Read before the ward round.', 1));
    expect(await texts()).toEqual([':Read before the ward round.', 'h-what:Definition first.', 'h-more:Ask about the cycle.']);
    expect((await call('GET', routes.ink.summary.path.replace(':slug', slug))).json.notes).toBe(3);
  });

  it('3. the same send again answers the same; that step with other words is a conflict; the next step edits', async () => {
    expect((await put(a, note('h-more', 'Ask about the cycle.', 1))).json.note.step).toBe(1);
    expect(code(await put(a, note('h-more', 'Something else.', 1)))).toBe('CONFLICT');
    expect((await put(a, note('h-more', 'Ask about the whole cycle.', 2))).json.note).toMatchObject({ step: 2, text: 'Ask about the whole cycle.' });
    expect(code(await put(a, note('h-more', 'An older edit.', 1)))).toBe('CONFLICT');
    expect(code(await put(a, { ...note('h-more', 'x', 3), topic: `none-${run}` }))).toBe('CONFLICT');
  });

  it('4. delete with Undo: the note leaves the list, the same delete again is the same, Undo sends the words back', async () => {
    const del = await put(a, { step: 3, deleted: true });
    expect(del.json).toMatchObject({ deleted: true, note: { id: a, step: 3 } });
    expect(await texts()).not.toContain('h-more:Ask about the whole cycle.');
    expect((await put(a, { step: 3, deleted: true })).json.deleted).toBe(true);
    expect((await put(a, note('h-more', 'Ask about the whole cycle.', 4))).json).toMatchObject({ deleted: false, note: { step: 4 } });
    expect(await texts()).toContain('h-more:Ask about the whole cycle.');
    expect(code(await put(randomUUID(), { step: 2, deleted: true }))).toBe('NOT_FOUND');
  });

  it('5. what cannot be kept: a section the version does not have, a version never published, words that are not plain text', async () => {
    expect((await put(randomUUID(), note('b-definition', 'Not a heading.', 1))).json.error.issues[0].path).toBe('section');
    expect((await put(randomUUID(), note('h-what', 'Too new.', 1, 9))).json.error.issues[0].path).toBe('version');
    expect(code(await put(randomUUID(), note('h-what', 'bell\u0007', 1)))).toBe('VALIDATION_FAILED');
    expect(code(await put(randomUUID(), note('h-what', 'x'.repeat(2001), 1)))).toBe('VALIDATION_FAILED');
    expect(code(await put(randomUUID(), note('h-what', 'x', 2 ** 31)))).toBe('VALIDATION_FAILED');
    // Line breaks sent as CRLF are kept as LF.
    const crlf = randomUUID();
    expect((await put(crlf, note('h-what', 'one\r\ntwo', 1))).json.note.text).toBe('one\ntwo');
    await sql`delete from learning.section_notes where id = ${crlf}`;
  });

  it('6. the heading’s words change in a later version: her note there no longer fits (from an earlier version); the others do', async () => {
    await publish(doc('2 · The cycle, again'));
    const notes = (await list()).json.notes as Json[];
    expect(notes.map((n) => [n.section, n.fits])).toEqual([['', true], ['h-what', true], ['h-more', false]]);
    expect((await list()).json.liveVersion).toBe(2);
    // Written again on the version on screen, it fits again.
    expect((await put(a, note('h-more', 'Ask about the whole cycle.', 5, 2))).json.note.fits).toBe(true);
  });

  it('6b. the toast’s Undo sends the version the note was written on: it is back as it was, still from an earlier version', async () => {
    // The reader's Undo (R1-158 review H1): a note under the heading's old words stays "from an earlier version".
    const d = randomUUID();
    expect((await put(d, note('h-more', 'Written under the old heading.', 1, 1))).json.note.fits).toBe(false);
    await put(d, { step: 2, deleted: true });
    expect((await put(d, note('h-more', 'Written under the old heading.', 3, 1))).json).toMatchObject({ deleted: false, note: { version: 1, fits: false } });
    await sql`delete from learning.section_notes where id = ${d}`;
  });

  it('7. a note holds 200 of her notes: the next new one is NOTES_LIMIT; an Undo of a delete is never refused', async () => {
    // Scaffolding: 197 more notes written straight in (3 stand); deleted below.
    await sql`insert into learning.section_notes (id, doctor_id, topic_slug, section, text, topic_version, step, body_hash)
      select gen_random_uuid(), ${asha.id}, ${slug}, '', 'filler', 1, 1, 'scaffold' from generate_series(1, 197)`;
    const r = await put(randomUUID(), note('h-what', 'One too many.', 1, 2));
    expect([r.status, code(r)]).toEqual([409, 'NOTES_LIMIT']);
    await put(b, { step: 2, deleted: true });
    await sql`insert into learning.section_notes (id, doctor_id, topic_slug, section, text, topic_version, step, body_hash) values (${randomUUID()}, ${asha.id}, ${slug}, '', 'filler', 1, 1, 'scaffold')`;
    expect((await put(b, note('h-what', 'Definition first.', 3, 2))).json.deleted).toBe(false);
    expect((await list()).json.notes).toHaveLength(SECTION_NOTES_PER_TOPIC_MAX + 1);
    // Long after its delete, a restore counts as a new note does (5c review M2).
    await put(b, { step: 4, deleted: true });
    await sql`update learning.section_notes set deleted_at = now() - interval '11 minutes' where id = ${b}`;
    await put(randomUUID(), note('', 'Fills the room again.', 1, 2));
    expect(code(await put(b, note('h-what', 'Definition first.', 5, 2)))).toBe('NOTES_LIMIT');
    await sql`delete from learning.section_notes where doctor_id = ${asha.id} and (body_hash = 'scaffold' or text = 'Fills the room again.')`;
    await put(b, note('h-what', 'Definition first.', 5, 2));
  });

  it('8. a note deleted 30 days ago goes for good at the notes clock; an Undo after that makes it again as a new note', async () => {
    await put(c, { step: 2, deleted: true });
    // Scaffolding: the delete moved 31 days back.
    await sql`update learning.section_notes set deleted_at = now() - interval '31 days' where id = ${c}`;
    expect(await app.get(SectionNotesService).purge(new Date())).toBeGreaterThanOrEqual(1);
    expect((await sql`select count(*)::int as n from learning.section_notes where id = ${c}`)[0]!.n).toBe(0);
    expect((await put(c, note('', 'Read before the ward round.', 3, 2))).json.note).toMatchObject({ text: 'Read before the ward round.', step: 3 });
  });

  it('9. past 200 deleted notes on a note, the oldest deleted go for good', async () => {
    // Scaffolding: 200 deleted notes written straight in, a day old; deleted below.
    await sql`insert into learning.section_notes (id, doctor_id, topic_slug, section, text, topic_version, step, body_hash, deleted_at)
      select gen_random_uuid(), ${asha.id}, ${slug}, '', 'old', 1, 2, 'scaffold', now() - interval '1 day' + n * interval '1 second' from generate_series(1, 200) n`;
    await put(c, { step: 4, deleted: true });
    expect((await sql`select count(*)::int as n from learning.section_notes where doctor_id = ${asha.id} and deleted_at is not null`)[0]!.n).toBe(200);
    expect((await sql`select count(*)::int as n from learning.section_notes where id = ${c}`)[0]!.n).toBe(1);
    await sql`delete from learning.section_notes where body_hash = 'scaffold' and doctor_id = ${asha.id}`;
  });
});
