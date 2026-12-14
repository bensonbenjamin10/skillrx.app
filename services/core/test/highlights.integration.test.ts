import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { HIGHLIGHTS_PER_TOPIC_MAX, routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { INK_COST } from '../src/modules/learning/domain/ink';
import { HIGHLIGHT_MARK_COST, HighlightsService } from '../src/modules/learning/service/highlights.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `hl-book-${run}`;
const slug = `hl-topic-${run}`;
const fullSlug = `hl-full-${run}`;
const doc = (s: string, order: number, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug: s, book, order });
  edit(d);
  return d;
};
const block = (d: Json, id: string) => d.blocks.find((b: Json) => b.id === id) as Json;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
const asha = { tok: '', id: '' };
const ravi = { tok: '', id: '' };
const full = { tok: '', id: '' };

const call = async (method: Method, path: string, body?: unknown, tok = asha.tok) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json;
  return { tok: s.accessToken as string, id: s.doctor.id as string };
};
const A = '/v1/admin/content';
const publish = async (d: Json, extra: Json = {}) => {
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  const p = await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.', ...extra }, admin);
  expect(p.status, JSON.stringify(p.json)).toBe(200);
};
const H = routes.highlights;
const code = (r: { json: Json }) => r.json.error?.code as string | undefined;
const list = async (tok = asha.tok, topic = slug) => (await call('GET', H.list.path.replace(':slug', topic), undefined, tok)).json;
const ids = async (tok = asha.tok, topic = slug) => ((await list(tok, topic)).highlights as Json[]).map((h) => h.id as string);
const keep = (marks: Json[], more: Json = {}, batchId: string = randomUUID(), tok = asha.tok) => call('PUT', H.keep.path.replace(':batchId', batchId), { topic: slug, version: 1, origin: { by: 'doctor' }, marks, ...more }, tok);
const undo = (batchId: string, tok = asha.tok) => call('DELETE', H.undo.path.replace(':batchId', batchId), undefined, tok);
const remove = (id: string, tok = asha.tok) => call('DELETE', H.remove.path.replace(':id', id), undefined, tok);
/** An ask of the doctor's about a note, as Ask Rx leaves one (Rx itself is not run here). */
const askOf = async (doctorId: string, topic: string) => {
  const id = randomUUID();
  await sql`insert into learning.rx_asks (id, doctor_id, day, question, topic_slug, topic_version, state) values (${id}, ${doctorId}, '2026-12-13', 'What is a seed for?', ${topic}, 1, 'answer')`;
  return id;
};

// Places in the fixture note. The definition reads "A fixture is fixed sample data that a test reads. …".
const WORDS = { block: 'b-definition', range: [13, 30] };
const ROW = { block: 'b-kinds', part: 'r2' };
const CELL = { block: 'b-kinds', part: 'r2', cell: 1, range: [0, 5] };
const LIST = { block: 'b-steps' };
const ITEM = { block: 'b-steps', part: 'i1' };
const CYCLE = { block: 'b-cycle' };

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91932${run.slice(1)}`] });
  admin = (await signIn(`+91932${run.slice(1)}`)).tok;
  await call('PATCH', '/v1/me', { displayName: 'Highlights Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Highlights Textbook', edition: '1e', shortLabel: 'HL1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Marking', pages: { from: 1, to: 50 } }, admin);
  await publish(doc(slug, 1));
  await publish(doc(fullSlug, 2));
  Object.assign(asha, await signIn(`+91933${run.slice(1)}`));
  Object.assign(ravi, await signIn(`+91934${run.slice(1)}`));
  Object.assign(full, await signIn(`+91935${run.slice(1)}`));
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe("Highlights (R1-51): a doctor keeps Rx's marks as their own highlights, takes that back, and finds them again", () => {
  let turn = '';
  const first = randomUUID();
  let rowId = '';
  let wordsId = '';

  it('1. nothing yet; it needs a signed-in doctor, a live note and a well-formed call', async () => {
    expect(await list()).toEqual({ topic: slug, version: 1, highlights: [], limit: HIGHLIGHTS_PER_TOPIC_MAX });
    expect((await call('GET', H.list.path.replace(':slug', slug), undefined, '')).status).toBe(401);
    expect((await keep([{ n: 1, anchor: ROW }], {}, randomUUID(), '')).status).toBe(401);
    expect(code(await call('GET', H.list.path.replace(':slug', `none-${run}`)))).toBe('NOT_FOUND');
    expect(code(await keep([{ n: 1, anchor: ROW }], { topic: `none-${run}` }))).toBe('NOT_FOUND');
    expect((await keep([])).status).toBe(400);
    expect((await keep([{ n: 1, anchor: ROW }, { n: 1, anchor: ITEM }])).status).toBe(400);
    expect((await keep([{ n: 1, anchor: ROW, words: 'Seed' }])).status).toBe(400);
    expect(code(await keep([{ n: 1, anchor: ROW }], {}, 'not-an-id'))).toBe('NOT_FOUND');
    expect((await list()).highlights).toEqual([]);
  });

  it("2. keeps Rx's marks in one call: a row, some words, and one that is not in the note is dropped without failing the rest", async () => {
    turn = await askOf(asha.id, slug);
    const kept = await keep([{ n: 1, anchor: ROW, label: '  What a seed is for ' }, { n: 2, anchor: WORDS, label: 'The definition' }, { n: 3, anchor: { block: 'b-kinds', part: 'r9' } }], { origin: { by: 'rx', turn } }, first);
    expect(kept.status, JSON.stringify(kept.json)).toBe(200);
    expect(kept.json.dropped).toEqual([{ n: 3, reason: 'place' }]);
    expect(kept.json.kept).toEqual([
      { n: 1, already: false, highlight: { id: expect.any(String), anchor: ROW, origin: 'rx', askId: turn, label: 'What a seed is for', style: 'highlight', colour: 'yellow', version: 1, fits: true, at: expect.any(String) } },
      { n: 2, already: false, highlight: { id: expect.any(String), anchor: WORDS, origin: 'rx', askId: turn, label: 'The definition', style: 'highlight', colour: 'yellow', version: 1, fits: true, at: expect.any(String) } },
    ]);
    [rowId, wordsId] = kept.json.kept.map((k: Json) => k.highlight.id);
    // On the next open of the note, on any device: the same two, in the order made. No note text anywhere.
    const mine = await list();
    expect(mine.highlights).toEqual(kept.json.kept.map((k: Json) => k.highlight));
    expect(JSON.stringify(mine)).not.toContain('fixed sample data');
    expect((await list(ravi.tok)).highlights).toEqual([]);
  });

  it('3. the same call sent again answers the same and writes nothing; the same id for another call is a clash', async () => {
    const marks = [{ n: 1, anchor: ROW, label: 'What a seed is for' }, { n: 2, anchor: WORDS, label: 'The definition' }, { n: 3, anchor: { block: 'b-kinds', part: 'r9' } }];
    const again = await keep(marks, { origin: { by: 'rx', turn } }, first);
    expect(again.json.kept.map((k: Json) => [k.n, k.highlight.id, k.already])).toEqual([[1, rowId, false], [2, wordsId, false]]);
    expect(again.json.dropped).toEqual([{ n: 3, reason: 'place' }]);
    expect(await ids()).toEqual([rowId, wordsId]);
    expect(code(await keep([{ n: 1, anchor: ITEM }], {}, first))).toBe('CONFLICT');
    expect(code(await keep(marks, { origin: { by: 'rx', turn } }, first, ravi.tok))).toBe('CONFLICT');
    expect(await ids()).toEqual([rowId, wordsId]);
    expect(await ids(ravi.tok)).toEqual([]);
  });

  it("4. Rx's marks name the doctor's own ask about this note", async () => {
    const bad = async (t: string, tok = asha.tok) => code(await keep([{ n: 1, anchor: ITEM }], { origin: { by: 'rx', turn: t } }, randomUUID(), tok));
    expect(await bad(randomUUID())).toBe('VALIDATION_FAILED');
    expect(await bad(turn, ravi.tok)).toBe('VALIDATION_FAILED');
    expect(await bad(await askOf(asha.id, fullSlug))).toBe('VALIDATION_FAILED');
    expect(await ids()).toEqual([rowId, wordsId]);
  });

  it('5. a second answer on the same places: what is there is not added again, and undoing the second call leaves it', async () => {
    const second = randomUUID();
    const kept = await keep([{ n: 1, anchor: ROW }, { n: 2, anchor: ITEM }, { n: 3, anchor: ITEM }], {}, second);
    expect(kept.json.kept.map((k: Json) => [k.n, k.already])).toEqual([[1, true], [2, false], [3, true]]);
    expect(kept.json.kept[0].highlight.id).toBe(rowId);
    expect(kept.json.kept[0].highlight.origin).toBe('rx');
    expect(kept.json.kept[2].highlight.id).toBe(kept.json.kept[1].highlight.id);
    expect(await ids()).toEqual([rowId, wordsId, kept.json.kept[1].highlight.id]);
    expect((await undo(second)).json).toEqual({ removed: 1 });
    expect(await ids()).toEqual([rowId, wordsId]);
    // Undone is undone: the call sent again late writes nothing, and a second Undo finds nothing.
    expect((await keep([{ n: 1, anchor: ROW }, { n: 2, anchor: ITEM }, { n: 3, anchor: ITEM }], {}, second)).json).toEqual({ kept: [], dropped: [] });
    expect((await undo(second)).json).toEqual({ removed: 0 });
    expect(await ids()).toEqual([rowId, wordsId]);
  });

  it('6. an Undo that arrives before its call, and another doctor pressing Undo on a call that is not theirs', async () => {
    const early = randomUUID();
    expect((await undo(early)).json).toEqual({ removed: 0 });
    expect((await keep([{ n: 1, anchor: ITEM }], {}, early)).json).toEqual({ kept: [], dropped: [] });
    expect((await undo(first, ravi.tok)).json).toEqual({ removed: 0 });
    expect(await ids()).toEqual([rowId, wordsId]);
    // Nor did it mark the call undone: sent again by its own doctor it still answers with what it kept.
    const marks = [{ n: 1, anchor: ROW, label: 'What a seed is for' }, { n: 2, anchor: WORDS, label: 'The definition' }, { n: 3, anchor: { block: 'b-kinds', part: 'r9' } }];
    expect((await keep(marks, { origin: { by: 'rx', turn } }, first)).json.kept.map((k: Json) => k.highlight.id)).toEqual([rowId, wordsId]);
    expect((await undo(first, '')).status).toBe(401);
  });

  it('7. two calls at once on the same place make one highlight', async () => {
    const [x, y] = await Promise.all([keep([{ n: 1, anchor: CELL }], {}, randomUUID()), keep([{ n: 1, anchor: CELL }], {}, randomUUID())]);
    expect([x.json.kept[0].already, y.json.kept[0].already].sort()).toEqual([false, true]);
    expect(x.json.kept[0].highlight.id).toBe(y.json.kept[0].highlight.id);
    expect((await ids()).length).toBe(3);
    expect((await remove(x.json.kept[0].highlight.id)).json).toEqual({ removed: 1 });
    // Two doctors, one id, at the same moment (ids are the apps' own, so this is a bug or an attack): one is refused, cleanly.
    const shared = randomUUID();
    const [mine, theirs] = await Promise.all([keep([{ n: 1, anchor: CELL }], {}, shared), keep([{ n: 1, anchor: CELL }], {}, shared, ravi.tok)]);
    expect([mine.status, theirs.status].sort()).toEqual([200, 409]);
    expect([code(mine), code(theirs)].filter(Boolean)).toEqual(['CONFLICT']);
    expect((await ids()).length + (await ids(ravi.tok)).length).toBe(3);
    expect((await undo(shared)).status).toBe(200);
    expect((await undo(shared, ravi.tok)).status).toBe(200);
    expect([(await ids()).length, (await ids(ravi.tok)).length]).toEqual([2, 0]);
    // The same call twice at once (a double tap): one call, answered twice.
    const twice = randomUUID();
    const [p, q] = await Promise.all([keep([{ n: 1, anchor: CELL }], {}, twice), keep([{ n: 1, anchor: CELL }], {}, twice)]);
    expect([p.status, q.status]).toEqual([200, 200]);
    expect(q.json).toEqual(p.json);
    expect(p.json.kept[0].already).toBe(false);
    expect((await undo(twice)).json).toEqual({ removed: 1 });
  });

  it('8. removes one; removing twice is not an error; a call sent again late does not bring it back', async () => {
    const batch = randomUUID();
    const marks = [{ n: 1, anchor: LIST }, { n: 2, anchor: ITEM }, { n: 3, anchor: CYCLE }];
    const kept = await keep(marks, {}, batch);
    const [listId, itemId, cycleId] = kept.json.kept.map((k: Json) => k.highlight.id as string);
    expect((await remove(itemId, ravi.tok)).json).toEqual({ removed: 0 });
    expect((await remove(itemId)).json).toEqual({ removed: 1 });
    expect((await remove(itemId)).json).toEqual({ removed: 0 });
    expect(code(await remove('not-an-id'))).toBe('NOT_FOUND');
    const late = await keep(marks, {}, batch);
    expect(late.json).toEqual({ kept: [kept.json.kept[0], kept.json.kept[2]], dropped: [] });
    expect(await ids()).toEqual([rowId, wordsId, listId, cycleId]);
    // The place is free again: the doctor can highlight it anew, in a new call.
    expect((await keep([{ n: 1, anchor: ITEM }])).json.kept[0].already).toBe(false);
    expect((await ids()).length).toBe(5);
  });

  it('9. the note is republished: marks on a row, a list or an item stay; words that changed, and a block that went, no longer fit', async () => {
    await publish(
      doc(slug, 1, (d) => {
        block(d, 'b-definition').content[0].text = 'In short, a fixture is ';
        block(d, 'b-steps').items[2].text = 'Check the result twice';
        block(d, 'b-kinds').rows[0].cells[1] = 'Tests only';
        d.blocks.splice(d.blocks.indexOf(block(d, 'b-cycle')), 1);
      }),
      { acceptRemovedBlockIds: ['b-cycle'] },
    );
    const after = await list();
    expect(after.version).toBe(2);
    expect(after.highlights.map((h: Json) => [h.anchor, h.fits, h.version])).toEqual([[ROW, true, 1], [WORDS, false, 1], [LIST, true, 1], [CYCLE, false, 1], [ITEM, true, 1]]);
    // A call sent again now answers with what it kept, judged against the note as it is today.
    const marks = [{ n: 1, anchor: ROW, label: 'What a seed is for' }, { n: 2, anchor: WORDS, label: 'The definition' }, { n: 3, anchor: { block: 'b-kinds', part: 'r9' } }];
    expect((await keep(marks, { origin: { by: 'rx', turn } }, first)).json.kept.map((k: Json) => [k.n, k.highlight.fits])).toEqual([[1, true], [2, false]]);
    // A call made on the old version keeps nothing: its ranges count characters of a text that is no longer served.
    const stale = await keep([{ n: 1, anchor: CELL }, { n: 2, anchor: ROW }]);
    expect(stale.json).toEqual({ kept: [], dropped: [{ n: 1, reason: 'noteChanged' }, { n: 2, reason: 'noteChanged' }] });
    expect((await ids()).length).toBe(5);
    // On the new version: the range that no longer fits gives way to a new mark at the same place.
    const fresh = await keep([{ n: 1, anchor: WORDS }, { n: 2, anchor: ROW }], { version: 2 });
    expect(fresh.json.kept.map((k: Json) => [k.n, k.already, k.highlight.fits, k.highlight.version])).toEqual([[1, false, true, 2], [2, true, true, 1]]);
    expect(fresh.json.kept[0].highlight.id).not.toBe(wordsId);
    const now = await ids();
    expect(now).not.toContain(wordsId);
    expect(now).toContain(fresh.json.kept[0].highlight.id);
    expect(now.length).toBe(5);
  });

  it('10. a withdrawn note is not listed and takes no highlights; live again, they are all there', async () => {
    const before = await ids();
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'A reported error.' }, admin)).status).toBe(200);
    expect(code(await call('GET', H.list.path.replace(':slug', slug)))).toBe('NOT_FOUND');
    expect(code(await keep([{ n: 1, anchor: CELL }], { version: 2 }))).toBe('NOT_FOUND');
    // A call sent again is still answered (it is not a new call): with what it kept, none of which fits a note that is not live.
    const marks = [{ n: 1, anchor: ROW, label: 'What a seed is for' }, { n: 2, anchor: WORDS, label: 'The definition' }, { n: 3, anchor: { block: 'b-kinds', part: 'r9' } }];
    const again = await keep(marks, { origin: { by: 'rx', turn } }, first);
    expect(again.status).toBe(200);
    expect(again.json.kept.map((k: Json) => [k.n, k.highlight.fits])).toEqual([[1, false]]);
    await publish(doc(slug, 1, (d) => (block(d, 'b-definition').content[0].text = 'In short, a fixture is ')));
    expect(await ids()).toEqual(before);
  });
});

describe('Highlights: the limits', () => {
  const ranges = (from: number, count: number) => Array.from({ length: count }, (_, i) => ({ n: i + 1, anchor: { block: 'b-definition', range: [Math.floor((from + i) / 15), Math.floor((from + i) / 15) + 3 + ((from + i) % 15)] } }));
  const fill = (marks: Json[]) => keep(marks, { topic: fullSlug }, randomUUID(), full.tok);

  it('11. a note holds 300 highlights: past that the rest of a call is dropped, never the whole call', async () => {
    const made: string[] = [];
    for (let from = 0; from < HIGHLIGHTS_PER_TOPIC_MAX - 2; from += 20) {
      const kept = await fill(ranges(from, Math.min(20, HIGHLIGHTS_PER_TOPIC_MAX - 2 - from)));
      expect(kept.json.dropped, JSON.stringify(kept.json.dropped)).toEqual([]);
      made.push(...kept.json.kept.map((k: Json) => k.highlight.id));
    }
    // The list is in the order made: the calls in turn, and each call's marks by their number.
    expect(await ids(full.tok, fullSlug)).toEqual(made);
    expect(made.length).toBe(HIGHLIGHTS_PER_TOPIC_MAX - 2);
    const over = await fill([{ n: 1, anchor: ROW }, { n: 2, anchor: ITEM }, { n: 3, anchor: LIST }, { n: 4, anchor: ranges(0, 1)[0]!.anchor }]);
    expect(over.json.kept.map((k: Json) => [k.n, k.already])).toEqual([[1, false], [2, false], [4, true]]);
    expect(over.json.dropped).toEqual([{ n: 3, reason: 'limit' }]);
    expect((await fill([{ n: 1, anchor: LIST }])).json).toEqual({ kept: [], dropped: [{ n: 1, reason: 'limit' }] });
    expect((await ids(full.tok, fullSlug)).length).toBe(HIGHLIGHTS_PER_TOPIC_MAX);
  });

  it('12. highlights that no longer fit are not drawn, so they do not hold the note full', async () => {
    await publish(doc(fullSlug, 2, (d) => (block(d, 'b-definition').content[0].text = 'Put simply, a fixture is ')));
    const unfit = ((await list(full.tok, fullSlug)).highlights as Json[]).filter((h) => !h.fits).length;
    expect(unfit).toBeGreaterThan(250);
    const kept = await fill([{ n: 1, anchor: LIST }, { n: 2, anchor: CYCLE }]);
    expect(kept.status).toBe(200);
    expect(kept.json).toEqual({ kept: [], dropped: [{ n: 1, reason: 'noteChanged' }, { n: 2, reason: 'noteChanged' }] });
    const now = await keep([{ n: 1, anchor: LIST }, { n: 2, anchor: CYCLE }], { topic: fullSlug, version: 2 }, randomUUID(), full.tok);
    expect(now.json.kept.map((k: Json) => k.already)).toEqual([false, false]);
    expect(now.json.dropped).toEqual([]);
  });

  // Timeout 30 s: it fires the whole burst bucket of service calls, each a database round trip, past vitest's 5 s default on a slow CI runner.
  it('13. ink’s weighted rate (a mark or a removal costs as one ink change); an Undo is never the call that is refused', async () => {
    const service = app.get(HighlightsService);
    const doctorId = randomUUID();
    const at = new Date('2026-12-13T10:00:00Z');
    const body = { topic: slug, version: 1, origin: { by: 'doctor' as const }, marks: [{ n: 1, anchor: ROW }] };
    const sent = randomUUID();
    const firstAnswer = await service.keep(doctorId, sent, body, at);
    const burst = INK_COST.burst / HIGHLIGHT_MARK_COST;
    for (let i = 1; i < burst; i += 100) await Promise.all(Array.from({ length: Math.min(100, burst - i) }, () => service.remove(doctorId, randomUUID(), at)));
    await expect(service.remove(doctorId, randomUUID(), at)).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    await expect(service.keep(doctorId, randomUUID(), body, at)).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    // A call sent again is answered whatever the minute holds: it is not a new change.
    expect(await service.keep(doctorId, sent, body, at)).toEqual(firstAnswer);
    // The Undo of a call is never refused. An Undo of an id never seen writes a record, so it is counted as a change.
    expect(await service.undo(doctorId, sent, at)).toEqual({ removed: 0 });
    await expect(service.undo(doctorId, randomUUID(), at)).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect((await sql`select count(*)::int as n from learning.highlight_batches where doctor_id = ${doctorId}`)[0]!.n).toBe(1);
    // The bucket refills at 30,000 a minute: a removal goes through a second later.
    expect(await service.remove(doctorId, randomUUID(), new Date(at.getTime() + 1_000))).toEqual({ removed: 0 });
    await sql`delete from learning.highlight_batches where doctor_id = ${doctorId}`;
    await sql`delete from learning.highlights where doctor_id = ${doctorId}`;
  }, 30_000);

  it('14. an Undo is final however late its call is sent again; the record of a call that stands goes after a month, and only its own doctor\'s', async () => {
    const service = app.get(HighlightsService);
    const day = 86_400_000;
    const t0 = new Date('2026-06-01T10:00:00Z');
    const later = new Date(t0.getTime() + 31 * day);
    const body = (anchor: Json) => ({ topic: fullSlug, version: 2, origin: { by: 'doctor' as const }, marks: [{ n: 1, anchor }] }) as Parameters<HighlightsService['keep']>[2];
    const [undone, stands, young, others] = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
    const records = async () => (await sql`select id from learning.highlight_batches where id in ${sql([undone, stands, young, others])}`).map((r) => r.id as string).sort();
    expect((await service.keep(asha.id, undone, body(ROW), t0)).kept.length).toBe(1);
    expect(await service.undo(asha.id, undone, t0)).toEqual({ removed: 1 });
    const kept = await service.keep(asha.id, stands, body(ITEM), t0);
    await service.keep(ravi.id, others, body(ITEM), t0);
    await service.keep(asha.id, young, body(LIST), new Date(later.getTime() - 29 * day));
    // A month on, any write of the doctor's clears their old records: not the undone one, not a young one, not another doctor's.
    expect(await service.remove(asha.id, randomUUID(), later)).toEqual({ removed: 0 });
    expect(await records()).toEqual([undone, young, others].sort());
    expect(await service.keep(asha.id, undone, body(ROW), later)).toEqual({ kept: [], dropped: [] });
    expect(((await list(asha.tok, fullSlug)).highlights as Json[]).map((h) => h.anchor)).toEqual([ITEM, LIST]);
    // Known limit: the call that stands, sent again after its record went, is a new call (here its mark is still there).
    const late = await service.keep(asha.id, stands, body(ITEM), later);
    expect(late.kept.map((k) => [k.highlight.id, k.already])).toEqual([[kept.kept[0]!.highlight.id, true]]);
    expect(await service.undo(asha.id, young, later)).toEqual({ removed: 1 });
    expect(await service.remove(asha.id, kept.kept[0]!.highlight.id, later)).toEqual({ removed: 1 });
    expect((await ids(ravi.tok, fullSlug)).length).toBe(1);
  });

  it("15. word marks drawn with the pen (R1-24a): the app's id, a style and colour, a restyle its Undo puts back, an id that is not hers", async () => {
    const service = app.get(HighlightsService);
    const [me, them] = [randomUUID(), randomUUID()];
    const at = new Date('2026-12-14T10:00:00Z');
    const [mine, call1, call2] = [randomUUID(), randomUUID(), randomUUID()];
    const { version } = await service.list(me, slug);
    const body = (marks: Json[]) => ({ topic: slug, version, origin: { by: 'doctor' as const }, marks }) as Parameters<HighlightsService['keep']>[2];
    const first = await service.keep(me, call1, body([{ n: 1, anchor: WORDS, id: mine, style: 'underline', colour: 'red' }]), at);
    expect(first.kept).toEqual([{ n: 1, already: false, highlight: expect.objectContaining({ id: mine, style: 'underline', colour: 'red', fits: true }) }]);
    // The same place in another look restyles it; the call's Undo puts the underline back and removes nothing.
    const again = await service.keep(me, call2, body([{ n: 1, anchor: WORDS, style: 'circle', colour: 'blue' }]), at);
    expect(again.kept).toEqual([{ n: 1, already: true, restyled: true, highlight: expect.objectContaining({ id: mine, style: 'circle', colour: 'blue' }) }]);
    expect(await service.undo(me, call2, at)).toEqual({ removed: 0, restored: 1 });
    expect((await service.list(me, slug)).highlights).toEqual([expect.objectContaining({ id: mine, style: 'underline', colour: 'red' })]);
    // A mark that names no look (an older app, or "Keep them" from Rx) leaves her red underline as it is (review M1),
    // and answers with her highlight's id, not the id it sent (review M4: the app rewrites what it queued).
    const plain = await service.keep(me, randomUUID(), body([{ n: 1, anchor: WORDS, id: randomUUID() }]), at);
    expect(plain.kept).toEqual([{ n: 1, already: true, highlight: expect.objectContaining({ id: mine, style: 'underline', colour: 'red' }) }]);
    // Undo out of order (review M2): blue, then ink; undoing blue leaves ink, then undoing ink goes back to red, the look before both.
    const [blue, ink] = [randomUUID(), randomUUID()];
    await service.keep(me, blue, body([{ n: 1, anchor: WORDS, colour: 'blue' }]), at);
    await service.keep(me, ink, body([{ n: 1, anchor: WORDS, colour: 'ink' }]), at);
    expect(await service.undo(me, blue, at)).toEqual({ removed: 0 });
    expect((await service.list(me, slug)).highlights).toEqual([expect.objectContaining({ style: 'underline', colour: 'ink' })]);
    expect(await service.undo(me, ink, at)).toEqual({ removed: 0, restored: 1 });
    expect((await service.list(me, slug)).highlights).toEqual([expect.objectContaining({ style: 'underline', colour: 'red' })]);
    // Her id, sent by another doctor, or by her for another place: dropped, nothing written under it.
    expect((await service.keep(them, randomUUID(), body([{ n: 1, anchor: WORDS, id: mine }]), at)).dropped).toEqual([{ n: 1, reason: 'idTaken' }]);
    expect((await service.keep(me, randomUUID(), body([{ n: 1, anchor: ROW, id: mine }]), at)).dropped).toEqual([{ n: 1, reason: 'idTaken' }]);
    expect((await service.list(them, slug)).highlights).toEqual([]);
    expect((await keep([{ n: 1, anchor: ROW, style: 'scribble' }])).status).toBe(400);
    await sql`delete from learning.highlight_batches where doctor_id in ${sql([me, them])}`;
    await sql`delete from learning.highlights where doctor_id in ${sql([me, them])}`;
  });
});
