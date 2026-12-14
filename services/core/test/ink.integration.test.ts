import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { encodeInkPoints, routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `ink-book-${run}`;
const slug = `ink-topic-${run}`;
const other = `ink-other-${run}`;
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

const call = async (method: Method, path: string, body?: unknown, tok = asha.tok, headers: Record<string, string> = {}) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: { ...(tok ? { authorization: `Bearer ${tok}` } : {}), ...headers } });
  return { status: res.statusCode, json: (res.body ? res.json() : null) as Json, headers: res.headers };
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
const I = routes.ink;
const code = (r: { json: Json }) => r.json?.error?.code as string | undefined;
const frame = { width: 600, textScale: 1, platform: 'ios', layout: 1, device: 'tablet' };
const pts = (n = 3, x0 = 0) => encodeInkPoints(Array.from({ length: n }, (_, i) => ({ x: x0 + i * 10, y: i })));
const stroke = (block = 'b-definition', extra: Json = {}) => ({ id: randomUUID(), block, tool: 'pen', colour: 'ink', size: 20, space: 'px', points: pts(), ...extra });
const put = (changeId: string, body: Json, tok = asha.tok) => call('PUT', I.change.path.replace(':changeId', changeId), { topic: slug, ...body }, tok);
const list = async (tok = asha.tok, topic = slug) => call('GET', I.list.path.replace(':slug', topic), undefined, tok);
const shown = async (tok = asha.tok) => ((await list(tok)).json.strokes as Json[]).map((s) => s.id as string).sort();

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91942${run.slice(1)}`] });
  admin = (await signIn(`+91942${run.slice(1)}`)).tok;
  await call('PATCH', '/v1/me', { displayName: 'Ink Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Ink Textbook', edition: '1e', shortLabel: 'IN1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Writing', pages: { from: 1, to: 50 } }, admin);
  await publish(doc(slug, 1));
  await publish(doc(other, 2));
  Object.assign(asha, await signIn(`+91943${run.slice(1)}`));
  Object.assign(ravi, await signIn(`+91944${run.slice(1)}`));
});
afterAll(async () => {
  // Off the map, so later suites do not plan over these notes.
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug in (${slug}, ${other})`;
  await app?.close();
  await sql?.end();
});

describe('Ink (R1-24b): a doctor writes on a note, undoes and redoes, erases, and finds her ink again after the note changes', () => {
  const a = randomUUID();
  const s1 = stroke();
  const s2 = stroke('b-kinds');

  it('1. nothing yet; a signed-in doctor, a live note and a well-formed change', async () => {
    const empty = await list();
    expect(empty.status).toBe(200);
    expect(empty.json).toMatchObject({ topic: slug, rev: 0, liveVersion: 1, used: { strokes: 0, points: 0 }, frames: [], strokes: [] });
    expect((await list('')).status).toBe(401);
    expect(code(await list(asha.tok, `none-${run}`))).toBe('NOT_FOUND');
    expect((await put(randomUUID(), { version: 1, step: 1, add: [stroke()] })).status).toBe(400); // no frame
    expect(code(await put(randomUUID(), { topic: `none-${run}`, version: 1, step: 1, frame, add: [stroke()] }))).toBe('NOT_FOUND');
  });

  it('2. two strokes are kept; the list shows them with their frame, and its ETag answers 304 until something changes', async () => {
    const r = await put(a, { version: 1, step: 1, frame, add: [s1, s2] });
    expect(r.json).toEqual({ applied: true, step: 1, rev: 1, dropped: [] });
    const l = await list();
    const rows = (l.json.strokes as Json[]).map((s) => [s.id, s.block, s.section, s.version, s.fits, s.frame, s.points]).sort();
    expect(rows).toEqual([[s1.id, 'b-definition', 'h-what', 1, true, a, s1.points], [s2.id, 'b-kinds', 'h-what', 1, true, a, s2.points]].sort());
    expect(l.json.frames).toEqual([{ id: a, ...frame }]);
    expect(l.json.used).toEqual({ strokes: 2, points: 6 });
    expect(l.headers.etag).toBe('"1.1.b1"');
    expect(l.headers['cache-control']).toBe('private, no-cache');
    expect((await call('GET', I.list.path.replace(':slug', slug), undefined, asha.tok, { 'if-none-match': '"1.1.b1"' })).status).toBe(304);
    expect((await call('GET', I.list.path.replace(':slug', slug), undefined, asha.tok, { 'if-none-match': '"0.1.b1"' })).status).toBe(200);
    // Another doctor sees none of it.
    expect((await list(ravi.tok)).json.strokes).toEqual([]);
  });

  it('3. the same send again answers the same and writes nothing; the id with another body is a conflict', async () => {
    expect((await put(a, { version: 1, step: 1, frame, add: [s1, s2] })).json).toEqual({ applied: true, step: 1, rev: 1, dropped: [] });
    expect(code(await put(a, { version: 1, step: 2, frame, add: [s1] }))).toBe('CONFLICT');
    expect(code(await put(a, { topic: other, step: 2, applied: false }))).toBe('CONFLICT');
    // Another doctor's change with the same id is hers alone.
    expect((await put(a, { version: 1, step: 1, frame, add: [stroke()] }, ravi.tok)).json.dropped).toEqual([]);
  });

  it('4. Undo and Redo move only the step; a lower step changes nothing', async () => {
    expect((await put(a, { step: 2, applied: false })).json).toMatchObject({ applied: false, step: 2, dropped: [] });
    expect(await shown()).toEqual([]);
    expect((await put(a, { step: 2, applied: false })).json).toMatchObject({ applied: false, step: 2 });
    expect((await put(a, { version: 1, step: 3, frame, add: [s1, s2] })).json).toMatchObject({ applied: true, step: 3 });
    expect(await shown()).toEqual([s1.id, s2.id].sort());
    expect((await put(a, { step: 2, applied: false })).json).toMatchObject({ applied: true, step: 3 });
  });

  it('5. an Undo that arrives before its change: the change then writes nothing; its Redo is the first arrival', async () => {
    const b = randomUUID();
    const s3 = stroke();
    expect((await put(b, { step: 2, applied: false })).json).toMatchObject({ applied: false, step: 2 });
    expect((await put(b, { version: 1, step: 1, frame, add: [s3] })).json).toMatchObject({ applied: false, step: 2, dropped: [] });
    expect(await shown()).not.toContain(s3.id);
    expect((await sql`select count(*)::int as n from learning.ink_strokes where id = ${s3.id}`)[0]!.n).toBe(0);
    expect((await put(b, { version: 1, step: 3, frame, add: [s3] })).json).toMatchObject({ applied: true, step: 3 });
    expect(await shown()).toContain(s3.id);
  });

  it('6. erasing is order-free: an erase sent before its stroke still erases it, and undoing one of two erases leaves it erased', async () => {
    const e1 = randomUUID();
    const e2 = randomUUID();
    expect((await put(e1, { version: 1, step: 1, erase: [s1.id] })).json.dropped).toEqual([]);
    expect((await put(e2, { version: 1, step: 1, erase: [s1.id] })).json.dropped).toEqual([]);
    expect(await shown()).not.toContain(s1.id);
    await put(e1, { step: 2, applied: false });
    expect(await shown()).not.toContain(s1.id);
    await put(e2, { step: 2, applied: false });
    expect(await shown()).toContain(s1.id);
    const late = stroke();
    await put(randomUUID(), { version: 1, step: 1, erase: [late.id] });
    expect((await put(randomUUID(), { version: 1, step: 1, frame, add: [late] })).json.dropped).toEqual([]);
    expect(await shown()).not.toContain(late.id);
  });

  it('7. what cannot be taken is dropped with its reason: already, place, space, invalid, noteChanged, notFound', async () => {
    const onOther = stroke();
    await call('PUT', I.change.path.replace(':changeId', randomUUID()), { topic: other, version: 1, step: 1, frame, add: [onOther] });
    const bad = [stroke('b-definition', { id: s2.id }), stroke('b-nowhere'), stroke('b-definition', { space: 'box' }), stroke('b-definition', { points: 'AQ' })];
    const r = await put(randomUUID(), { version: 1, step: 1, frame, add: bad, erase: [onOther.id] });
    expect(r.json.dropped).toEqual([
      { id: s2.id, why: 'already' },
      { id: bad[1]!.id, why: 'place' },
      { id: bad[2]!.id, why: 'space' },
      { id: bad[3]!.id, why: 'invalid' },
      { id: onOther.id, why: 'notFound' },
    ]);
    const never = stroke();
    expect((await put(randomUUID(), { version: 9, step: 1, frame, add: [never] })).json.dropped).toEqual([{ id: never.id, why: 'noteChanged' }]);
  });

  it('8. the note changes: ink on a changed block no longer fits (dimmed); "Keep here" anchors it to the new version', async () => {
    await publish(doc(slug, 1, (d) => (block(d, 'b-definition').content[0].text = 'In short, a fixture is ')));
    const l = (await list()).json;
    expect(l.liveVersion).toBe(2);
    const fit = (id: string) => l.strokes.find((s: Json) => s.id === id)?.fits;
    expect([fit(s1.id), fit(s2.id)]).toEqual([false, true]);
    const sum = (await call('GET', I.summary.path.replace(':slug', slug))).json;
    expect(sum.blocks.find((b: Json) => b.block === 'b-definition')).toMatchObject({ dimmed: sum.blocks.find((b: Json) => b.block === 'b-definition').strokes });
    expect(sum.blocks.find((b: Json) => b.block === 'b-kinds')).toMatchObject({ strokes: 1, dimmed: 0 });
    const k = randomUUID();
    expect((await put(k, { version: 2, step: 1, keep: [s1.id] })).json.dropped).toEqual([]);
    const after = (await list()).json.strokes.find((s: Json) => s.id === s1.id);
    expect([after.fits, after.version]).toEqual([true, 2]);
    await put(k, { step: 2, applied: false });
    expect((await list()).json.strokes.find((s: Json) => s.id === s1.id).fits).toBe(false);
  });

  it('9. a withdrawn note: the list is 404, but a change queued against a version she saw is still kept', async () => {
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'A reported error.' }, admin)).status).toBe(200);
    expect(code(await list())).toBe('NOT_FOUND');
    const q = stroke('b-kinds');
    expect((await put(randomUUID(), { version: 2, step: 1, frame, add: [q] })).json.dropped).toEqual([]);
    await publish(doc(slug, 1, (d) => (block(d, 'b-definition').content[0].text = 'In short, a fixture is ')));
    expect(await shown()).toContain(q.id);
  });

  it('10. at once: ten sends of one change write it once; changes racing for the last room keep the note within its limit', async () => {
    const c = randomUUID();
    const s = stroke('b-kinds');
    const many = await Promise.all(Array.from({ length: 10 }, () => put(c, { version: 3, step: 1, frame, add: [s] })));
    expect(many.every((r) => r.status === 200 && r.json.applied)).toBe(true);
    expect((await sql`select count(*)::int as n from learning.ink_strokes where id = ${s.id}`)[0]!.n).toBe(1);
    // Scaffolding: 149 strokes of 2,000 points written straight in (298,000 points), deleted below.
    const fill = randomUUID();
    await sql`insert into learning.ink_changes (id, doctor_id, topic_slug, applied, step, body_hash) values (${fill}, ${ravi.id}, ${slug}, true, 1, 'scaffold')`;
    const bytes = Buffer.from(encodeInkPoints(Array.from({ length: 2000 }, (_, i) => ({ x: i % 50, y: i }))), 'base64url');
    for (let i = 0; i < 149; i++)
      await sql`insert into learning.ink_strokes (id, doctor_id, topic_slug, block, section, topic_version, block_print, tool, colour, size, space, points, point_count, change_id)
        values (${randomUUID()}, ${ravi.id}, ${slug}, 'b-kinds', 'h-what', 3, 'b1:x', 'pen', 'ink', 20, 'px', ${bytes}, 2000, ${fill})`;
    const big = () => stroke('b-kinds', { points: encodeInkPoints(Array.from({ length: 1000 }, (_, i) => ({ x: i % 50, y: i }))) });
    const race = await Promise.all(Array.from({ length: 6 }, () => put(randomUUID(), { version: 3, step: 1, frame, add: [big()] }, ravi.tok)));
    const kept = race.filter((r) => r.json.dropped.length === 0).length;
    // 298,003 points show (her one stroke of 3 from step 3): one more stroke of 1,000 fits, a second would pass 300,000.
    expect(kept).toBe(1);
    expect(race.filter((r) => r.json.dropped[0]?.why === 'limit').length).toBe(5);
    const used = (await list(ravi.tok)).json.used;
    expect(used.points).toBeLessThanOrEqual(300_000);
    await sql`delete from learning.ink_strokes where change_id = ${fill}`;
    await sql`delete from learning.ink_changes where id = ${fill}`;
  });

  it('11. lists read while she writes never carry an ETag ahead of their ink; a weakened tag and * answer 304 too', async () => {
    const path = I.list.path.replace(':slug', slug);
    const before = (await list(ravi.tok)).json;
    for (const h of [`W/"${before.rev}.${before.liveVersion}.b1"`, '*']) expect((await call('GET', path, undefined, ravi.tok, { 'if-none-match': h })).status).toBe(304);
    let writing = true;
    const writer = (async () => {
      for (let i = 0; i < 12; i++) expect((await put(randomUUID(), { version: 3, step: 1, frame, add: [stroke()] }, ravi.tok)).json.dropped).toEqual([]);
      writing = false;
    })();
    const seen: Json[] = [];
    const reader = async () => {
      while (writing) seen.push((await list(ravi.tok)).json);
    };
    await Promise.all([writer, reader(), reader(), reader()]);
    expect(seen.length).toBeGreaterThan(0);
    // Each change adds one stroke and one to the counter: a list never counts more changes than the strokes it shows.
    for (const l of seen) expect(l.rev - before.rev).toBeLessThanOrEqual(l.strokes.length - before.strokes.length);
  });

  it('12. the weighted guard stops a flood of ids, and ids not seen yet are kept up to 3,000 a note', async () => {
    const mira = await signIn(`+91945${run.slice(1)}`);
    const ids = () => Array.from({ length: 3000 }, () => randomUUID());
    const first = randomUUID();
    const sent = [await put(first, { version: 3, step: 1, erase: ids() }, mira.tok)];
    while (sent.length < 15 && sent.at(-1)!.status === 200) sent.push(await put(randomUUID(), { version: 3, step: 1, erase: ids() }, mira.tok));
    // 30,100 a change against a burst of 300,000 refilled at 500 a second: the 10th or 11th is refused.
    const refused = sent.at(-1)!;
    expect([sent.length, refused.status, code(refused), refused.json.error.retryAfterSeconds]).toEqual([expect.toSatisfy((n: number) => n === 10 || n === 11), 429, 'RATE_LIMITED', 60]);
    expect(sent[0]!.json.dropped).toEqual([]);
    expect(sent[1]!.json.dropped.length).toBe(3000);
    expect(sent[1]!.json.dropped.every((d: Json) => d.why === 'notFound')).toBe(true);
    expect((await sql`select count(*)::int as n from learning.ink_items where doctor_id = ${mira.id}`)[0]!.n).toBe(3000);
    // An Undo of a change the server holds is never limited.
    expect((await put(first, { step: 2, applied: false }, mira.tok)).status).toBe(200);
  });
});

describe('Ink, part 5: a queue sent at once, and room made on a full note (R1-24b)', () => {
  const sync = (changes: Json[], tok: string) => call('POST', I.sync.path, { changes }, tok);

  it('13. a queue runs in order, each change as its own PUT: drawn then undone, an id reused is an error in place, the rest go on', async () => {
    const nia = await signIn(`+91946${run.slice(1)}`);
    const c = randomUUID();
    const s = stroke();
    const reused = randomUUID();
    await put(reused, { version: 3, step: 1, erase: [randomUUID()] }, nia.tok);
    const r = await sync(
      [
        { id: c, change: { topic: slug, version: 3, step: 1, frame, add: [s] } },
        { id: reused, change: { topic: slug, version: 3, step: 1, erase: [randomUUID()] } },
        { id: c, change: { topic: slug, step: 2, applied: false } },
        { id: randomUUID(), change: { topic: `never-${run}`, version: 1, step: 1, erase: [randomUUID()] } },
      ],
      nia.tok,
    );
    expect(r.status).toBe(200);
    expect(r.json.results.map((x: Json) => (x.ok ? x.answer.applied : x.error))).toEqual([true, 'CONFLICT', false, 'NOT_FOUND']);
    expect(r.json.resumeAt).toBeUndefined();
    expect((await list(nia.tok)).json.strokes).toEqual([]);
    expect((await sync([], nia.tok)).status).toBe(400);
  });

  it('14. the guard stops a queue where it runs out and says where to resume; out at the first change, the call is a 429', async () => {
    const oma = await signIn(`+91947${run.slice(1)}`);
    const ids = () => Array.from({ length: 3000 }, () => randomUUID());
    // Nine PUTs of 3,000 ids (30,100 each) leave about 30,000 of the 300,000 burst.
    for (let i = 0; i < 9; i++) expect((await put(randomUUID(), { version: 3, step: 1, erase: ids() }, oma.tok)).status).toBe(200);
    const small = () => ({ id: randomUUID(), change: { topic: slug, version: 3, step: 1, erase: [randomUUID()] } });
    const flood = () => ({ id: randomUUID(), change: { topic: slug, version: 3, step: 1, erase: ids(), hide: ids() } }); // 60,100
    const r = await sync([small(), flood(), small()], oma.tok);
    expect(r.status).toBe(200);
    expect([r.json.results.length, r.json.resumeAt, r.json.retryAfterSeconds]).toEqual([1, 1, 60]);
    const again = await sync([flood()], oma.tok);
    expect([again.status, code(again), again.json.error.retryAfterSeconds]).toEqual([429, 'RATE_LIMITED', 60]);
  });

  it('15. a full note clears the strokes erased longest ago, only as many as it keeps, never an undone drawing; that erase’s Undo answers gone', async () => {
    const pia = await signIn(`+91948${run.slice(1)}`);
    // Scaffolding, deleted below: 2,998 strokes of an applied drawing, all but the last 10 erased (the oldest 5 by an
    // erase made now, the next 5 by one made two hours ago, the rest now); and one stroke of a drawing since undone,
    // erased four hours ago, which must keep its points for a Redo (5a review L1). 2,999 stored.
    const [drawn, undone, erasing, erasedBefore, erasedFirst, erasedRest] = [randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID()];
    const bytes = Buffer.from(pts(), 'base64url');
    await sql`insert into learning.ink_changes (id, doctor_id, topic_slug, applied, step, body_hash, created_at, changed_at) values
      (${drawn}, ${pia.id}, ${slug}, true, 1, 'scaffold', now() - interval '5 hours', now() - interval '5 hours'),
      (${undone}, ${pia.id}, ${slug}, false, 2, 'scaffold', now() - interval '6 hours', now() - interval '1 hour'),
      (${erasedFirst}, ${pia.id}, ${slug}, true, 1, 'scaffold', now() - interval '4 hours', now() - interval '4 hours'),
      (${erasedBefore}, ${pia.id}, ${slug}, true, 1, 'scaffold', now() - interval '2 hours', now() - interval '2 hours'),
      (${erasing}, ${pia.id}, ${slug}, true, 1, 'scaffold', now(), now()), (${erasedRest}, ${pia.id}, ${slug}, true, 1, 'scaffold', now(), now())`;
    await sql`insert into learning.ink_strokes (id, doctor_id, topic_slug, block, section, topic_version, block_print, tool, colour, size, space, points, point_count, change_id, created_at)
      select gen_random_uuid(), ${pia.id}, ${slug}, 'b-kinds', 'h-what', 3, 'b1:x', 'pen', 'ink', 20, 'px', ${bytes}, 3, ${drawn}, now() - interval '3 hours' + n * interval '1 second' from generate_series(1, 2998) n`;
    const [held] = await sql`insert into learning.ink_strokes (id, doctor_id, topic_slug, block, section, topic_version, block_print, tool, colour, size, space, points, point_count, change_id, created_at)
      values (gen_random_uuid(), ${pia.id}, ${slug}, 'b-kinds', 'h-what', 3, 'b1:x', 'pen', 'ink', 20, 'px', ${bytes}, 3, ${undone}, now() - interval '6 hours') returning id`;
    const all = (await sql`select id from learning.ink_strokes where doctor_id = ${pia.id} and change_id = ${drawn} order by created_at`).map((x) => x.id as string);
    const oldest = all.slice(0, 10);
    const erase = (change: string, ids: string[]) => sql`insert into learning.ink_items (doctor_id, change_id, target_id, kind, topic_slug) select ${pia.id}, ${change}, t, 'erase', ${slug} from unnest(${ids}::uuid[]) t`;
    await erase(erasing, oldest.slice(0, 5));
    await erase(erasedBefore, oldest.slice(5));
    await erase(erasedRest, all.slice(10, -10));
    await erase(erasedFirst, [held!.id as string]);
    // Four strokes kept and one dropped for its place: room is made for the four (3 past the cap), not five.
    const nowhere = stroke('b-nowhere');
    const r = await put(randomUUID(), { version: 3, step: 1, frame, add: [stroke(), stroke(), nowhere, stroke(), stroke()] }, pia.tok);
    expect(r.json.dropped).toEqual([{ id: nowhere.id, why: 'place' }]);
    const cleared = (await sql`select id from learning.ink_strokes where doctor_id = ${pia.id} and points is null order by created_at`).map((x) => x.id as string);
    expect(cleared).toEqual(oldest.slice(5, 8));
    const undo = await put(erasedBefore, { step: 2, applied: false }, pia.tok);
    expect(undo.json.dropped.map((d: Json) => `${d.id} ${d.why}`).sort()).toEqual(oldest.slice(5, 8).map((id) => `${id} gone`).sort());
    expect((await put(erasing, { step: 2, applied: false }, pia.tok)).json.dropped).toEqual([]);
    await sql`delete from learning.ink_items where doctor_id = ${pia.id}`;
    await sql`delete from learning.ink_strokes where doctor_id = ${pia.id}`;
    await sql`delete from learning.ink_changes where doctor_id = ${pia.id}`;
  });

  it('16. after 30 days an undone stroke loses its points (its Redo answers gone) and an erase naming nothing is forgotten', async () => {
    const quin = await signIn(`+91949${run.slice(1)}`);
    const old = randomUUID();
    const s = stroke();
    await put(old, { version: 3, step: 1, frame, add: [s] }, quin.tok);
    await put(old, { step: 2, applied: false }, quin.tok);
    const waiting = randomUUID();
    await put(waiting, { version: 3, step: 1, erase: [randomUUID()] }, quin.tok);
    // Scaffolding: both changes moved 31 days back.
    await sql`update learning.ink_changes set created_at = now() - interval '31 days', changed_at = now() - interval '31 days' where id in (${old}, ${waiting})`;
    // The note was swept at her first change today: the housekeeping waits a day (5a review M1).
    expect((await put(randomUUID(), { version: 3, step: 1, frame, add: [stroke()] }, quin.tok)).json.dropped).toEqual([]);
    expect((await sql`select points is null as cleared from learning.ink_strokes where id = ${s.id}`)[0]!.cleared).toBe(false);
    await sql`update learning.ink_revs set swept_at = now() - interval '25 hours' where doctor_id = ${quin.id}`;
    expect((await put(randomUUID(), { version: 3, step: 1, frame, add: [stroke()] }, quin.tok)).json.dropped).toEqual([]);
    expect((await sql`select points is null as cleared from learning.ink_strokes where id = ${s.id}`)[0]!.cleared).toBe(true);
    expect((await sql`select count(*)::int as n from learning.ink_items where change_id = ${waiting}`)[0]!.n).toBe(0);
    const redo = await put(old, { version: 3, step: 3, frame, add: [s] }, quin.tok);
    expect([redo.json.applied, redo.json.dropped]).toEqual([true, [{ id: s.id, why: 'gone' }]]);
    expect((await list(quin.tok)).json.strokes).toHaveLength(2);
  });
});
