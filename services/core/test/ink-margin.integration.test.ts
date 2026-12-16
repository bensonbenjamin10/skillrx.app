import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { encodeInkPoints, routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'PUT' | 'PATCH' | 'POST';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `margin-book-${run}`;
const slug = `margin-topic-${run}`;
const source = { origin: 'open-licence', title: 'A margin picture', licence: 'cc-by-4.0', credit: 'A. Author, CC BY 4.0', retrievedAt: '2026-12-12' };
let photo: Json = {};
const doc = (edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, book, order: 1 });
  // A picture, so a margin note can be written beside it.
  d.blocks.push({ type: 'image', id: 'b-photo', kind: 'photo', asset: { sha256: photo.sha256, width: 1600, height: 1200 }, alt: 'A margin picture', source });
  edit(d);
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
  expect((await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.' }, admin)).status).toBe(200);
};
const I = routes.ink;
const frame = { width: 600, textScale: 1, platform: 'ios', layout: 1, device: 'tablet' };
const at = (x0: number) => encodeInkPoints([0, 1, 2].map((i) => ({ x: x0 + i * 10, y: i * 40 })));
const stroke = (block: string, extra: Json = {}) => ({ id: randomUUID(), block, tool: 'pen', colour: 'ink', size: 20, space: 'px', points: at(100), ...extra });
const put = (changeId: string, body: Json) => call('PUT', I.change.path.replace(':changeId', changeId), { topic: slug, ...body });
const list = async () => (await call('GET', I.list.path.replace(':slug', slug))).json;
const byId = (l: Json, id: string) => (l.strokes as Json[]).find((s) => s.id === id) as Json;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91957${run.slice(1)}`] });
  admin = (await signIn(`+91957${run.slice(1)}`)).tok;
  await call('PATCH', '/v1/me', { displayName: 'Margin Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Margin Textbook', edition: '1e', shortLabel: 'MG1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Margins', pages: { from: 1, to: 50 } }, admin);
  const png = (await sharp({ create: { width: 1600, height: 1200, channels: 3, background: { r: Number(run) % 250, g: 60, b: 120 } } }).png().toBuffer()).toString('base64');
  photo = (await call('PUT', `/v1/admin/media/images/margin-${run}`, { data: png, source }, admin)).json;
  await publish(doc());
  Object.assign(asha, await signIn(`+91958${run.slice(1)}`));
});
afterAll(async () => {
  // Off the map, so later suites do not plan over this note.
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug = ${slug}`;
  await app?.close();
  await sql?.end();
});

describe('Margin notes (R1-183): a doctor writes beside a paragraph on her tablet and finds the note there again', () => {
  const change = randomUUID();
  // Beside the definition, in the left margin: x from the column's left edge, so it is negative.
  const left = stroke('b-definition', { side: 'left', points: at(-900) });
  // Beside the wide table, in the right margin: x from the column's right edge, never the table's drawn width.
  const right = stroke('b-kinds', { side: 'right', points: at(300) });
  // An old app's stroke on the column, sent with no side.
  const column = stroke('b-definition');

  it('1. a margin note on each side and a stroke on the column are kept in one change', async () => {
    const r = await put(change, { version: 1, step: 1, frame: { ...frame, blockWidths: { 'b-kinds': 1240 } }, add: [left, right, column] });
    expect(r.json).toEqual({ applied: true, step: 1, rev: 1, dropped: [] });
    const rows = await sql`select id, side from learning.ink_strokes where doctor_id = ${asha.id} order by side nulls first`;
    expect(rows.map((x) => [x.id, x.side])).toEqual([[column.id, null], [left.id, 'left'], [right.id, 'right']]);
  });

  it('2. the list gives each margin note its side and the column stroke none; My marks counts margin notes per paragraph', async () => {
    const l = await list();
    expect([byId(l, left.id).side, byId(l, right.id).side, 'side' in byId(l, column.id)]).toEqual(['left', 'right', false]);
    expect(byId(l, left.id)).toMatchObject({ block: 'b-definition', space: 'px', points: left.points, frame: change, fits: true });
    const sum = (await call('GET', I.summary.path.replace(':slug', slug))).json;
    const of = (b: string) => (sum.blocks as Json[]).find((x) => x.block === b);
    expect([of('b-definition'), of('b-kinds')]).toEqual([
      { block: 'b-definition', section: 'h-what', strokes: 2, dimmed: 0, margin: 1 },
      { block: 'b-kinds', section: 'h-what', strokes: 1, dimmed: 0, margin: 1 },
    ]);
  });

  it('3. refused: a side on picture ink or a side the contract does not know (400); a note past twice the column is invalid', async () => {
    expect((await put(randomUUID(), { version: 1, step: 1, frame, add: [stroke('b-definition', { space: 'box', side: 'left' })] })).json.error.code).toBe('VALIDATION_FAILED');
    expect((await put(randomUUID(), { version: 1, step: 1, frame, add: [stroke('b-definition', { side: 'top' })] })).json.error.code).toBe('VALIDATION_FAILED');
    const far = stroke('b-kinds', { side: 'right', points: encodeInkPoints([{ x: 12_001, y: 0 }]) });
    expect((await put(randomUUID(), { version: 1, step: 1, frame: { ...frame, blockWidths: { 'b-kinds': 1240 } }, add: [far] })).json.dropped).toEqual([{ id: far.id, why: 'invalid' }]);
    // A wide window's left margin (review m2): just past the column bounds' −w is kept; past two columns is invalid.
    const wideMargin = stroke('b-cycle', { side: 'left', points: encodeInkPoints([{ x: -6_001, y: 0 }]) });
    const pastReach = stroke('b-cycle', { side: 'left', points: encodeInkPoints([{ x: -12_001, y: 0 }]) });
    expect((await put(randomUUID(), { version: 1, step: 1, frame, add: [wideMargin, pastReach] })).json.dropped).toEqual([{ id: pastReach.id, why: 'invalid' }]);
    expect(byId(await list(), wideMargin.id).side).toBe('left');
  });

  it('3b. a margin note beside a picture is px and kept; the same change id resent without its side is a conflict', async () => {
    const beside = stroke('b-photo', { side: 'right', points: at(200) });
    const c = randomUUID();
    expect((await put(c, { version: 1, step: 1, frame, add: [beside] })).json.dropped).toEqual([]);
    expect(byId(await list(), beside.id)).toMatchObject({ block: 'b-photo', space: 'px', side: 'right' });
    // An older build resending the change without `side` is another body under the same id, never a silent other change.
    const again = await put(c, { version: 1, step: 1, frame, add: [{ ...beside, side: undefined }] });
    expect([again.status, again.json.error.code]).toEqual([409, 'CONFLICT']);
  });

  it('4. Undo and Redo bring a margin note back with its side; the daily housekeeping keeps it', async () => {
    await put(change, { step: 2, applied: false });
    expect((await list()).strokes.some((s: Json) => s.id === left.id)).toBe(false);
    await put(change, { version: 1, step: 3, frame: { ...frame, blockWidths: { 'b-kinds': 1240 } }, add: [left, right, column] });
    await sql`update learning.ink_revs set swept_at = now() - interval '25 hours' where doctor_id = ${asha.id}`;
    // Her next new change runs the housekeeping on the note.
    expect((await put(randomUUID(), { version: 1, step: 1, frame, add: [stroke('b-cycle')] })).json.dropped).toEqual([]);
    expect((await sql`select swept_at > now() - interval '1 hour' as swept from learning.ink_revs where doctor_id = ${asha.id}`)[0]!.swept).toBe(true);
    const l = await list();
    expect([byId(l, left.id).side, byId(l, right.id).side]).toEqual(['left', 'right']);
  });

  it('5. the paragraph changes: the margin note is dimmed like any ink on it, and "Keep here" keeps its side', async () => {
    await publish(doc((d) => (d.blocks.find((b: Json) => b.id === 'b-definition').content[0].text = 'In short, a margin is ')));
    const l = await list();
    expect([byId(l, left.id).fits, byId(l, left.id).side, byId(l, right.id).fits]).toEqual([false, 'left', true]);
    expect((await put(randomUUID(), { version: 2, step: 1, keep: [left.id] })).json.dropped).toEqual([]);
    expect(byId(await list(), left.id)).toMatchObject({ fits: true, version: 2, side: 'left' });
  });
});
