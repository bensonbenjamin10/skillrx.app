import { randomUUID } from 'node:crypto';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, describe, expect, it } from 'vitest';
import { WatchLaterListResponse } from '@skillrx/contracts';
import { A, call, doc, doctor, type Json, listenSuite, manifest, publish, resident, run, settle, slug, url } from './listen-harness';

const sql = postgres(url, { max: 1, onnotice: () => undefined });
listenSuite({ sql, migrate: () => runMigrations(url) });
afterAll(async () => {
  await sql.end();
});

/**
 * Watch later (R1-25 P6; server plan §7), the server's narrative: a doctor listens to a note with a lesson and a video →
 * Listen adds the lesson ("Added to Watch later.") → she taps Undo and it is out → the video she let pass (no answer to
 * "Play its sound" in 5 s) is added → the end-of-note card's read lists it → she marks it watched → My marks no longer
 * shows it waiting. A send again of an add is the same call; another doctor can neither see nor change her list; a block
 * that is not a video or lesson of the live note is refused; a republish that drops a block keeps the item, gone.
 */

const W = `/v1/learning/topics/${slug}/watch-later`;
const videoId = `wl-murmur-${run}`;
const otherVideoId = `wl-click-${run}`;
const source = { origin: 'youtube', title: 'MR murmur', licence: 'youtube-embed', credit: 'Video: Heart Sounds on YouTube', from: 'https://www.youtube.com/watch?v=abcdefghijk', retrievedAt: '2026-12-12' };
const lesson = {
  type: 'active-lesson', id: 'b-lesson', title: 'Sort the shapes', minutes: 4, reason: 'Doing the sort teaches the rule.', intro: 'Sort one case.', fallback: 'Round things are circles.',
  steps: [{ kind: 'reveal', id: 'st-one', prompt: 'How many sides has a hexagon?', why: 'Hex is six.', answer: 'Six.' }],
};
let pin: Json = {};
let otherPin: Json = {};
/**
 * The note with the video after its first text block and the lesson closing section 1; `drop` leaves blocks out (a
 * republish); `other` puts another video at `b-video` (a republish that changes the video, review M2).
 */
const note = (drop: string[] = [], other = false) =>
  doc(slug, (d) => {
    d.blocks.splice(d.blocks.findIndex((b: Json) => b.id === 'h-writing'), 0, lesson);
    const video = other ? { type: 'video', id: 'b-video', title: 'Mid-systolic click', video: otherPin, durationSec: 90, source } : { type: 'video', id: 'b-video', title: 'MR murmur', video: pin, durationSec: 258, source };
    d.blocks.splice(d.blocks.findIndex((b: Json) => b.type === 'text') + 1, 0, video);
    d.blocks = d.blocks.filter((b: Json) => !drop.includes(b.id));
  });
const add = (blockId: string, id: string, src = 'listen', token = doctor) => call('PUT', `${W}/${blockId}`, { id, source: src }, token);
const undo = (blockId: string, id: string, token = doctor) => call('POST', `${W}/${blockId}/undo`, { id }, token);
const list = async (token = doctor) => {
  const r = await call('GET', W, undefined, token);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return WatchLaterListResponse.parse(r.json);
};
/** A republish that drops blocks: the content head confirms what learners may have anchored to (`acceptRemovedBlockIds`). */
const republishWithout = async (drop: string[]) => {
  const draft = await call('POST', `${A}/import`, note(drop));
  expect([200, 201], JSON.stringify(draft.json)).toContain(draft.status);
  return call('POST', `${A}/topics/${slug}/publish`, { contentHash: draft.json.draft.contentHash, note: 'Trimmed.', acceptRemovedBlockIds: drop });
};
/** Her items' states at one block (other blocks of the note may hold items of their own). */
const states = async (blockId: string) => (await list()).items.filter((i) => i.blockId === blockId).map((i) => i.state);
const idOf = async (token: string) => (await call('GET', '/v1/me', undefined, token)).json.id as string;

describe('a doctor keeps what Listen could not play in Watch later, watches it, and it stops waiting', () => {
  const lessonAdd = randomUUID();
  const videoAdd = randomUUID();

  it('the note is published with a lesson and a video, and its Listen script passes both', async () => {
    const v = await call('PUT', `/v1/admin/media/videos/${videoId}`, { provider: 'youtube', ref: 'abcdefghijk', title: 'MR murmur', durationSec: 258, transcript: `The murmur (run ${run}).`, captions: true, source });
    expect(v.status, JSON.stringify(v.json)).toBe(200);
    pin = { id: videoId, sha256: v.json.sha256 };
    const o = await call('PUT', `/v1/admin/media/videos/${otherVideoId}`, { provider: 'youtube', ref: 'bcdefghijkl', title: 'Mid-systolic click', durationSec: 90, transcript: `The click (run ${run}).`, captions: true, source });
    expect(o.status, JSON.stringify(o.json)).toBe(200);
    otherPin = { id: otherVideoId, sha256: o.json.sha256 };
    const p = await publish(note());
    expect(p.status, JSON.stringify(p.json)).toBe(200);
    await settle();
    const { m } = await manifest(doctor);
    const media = m!.sections.flatMap((s) => s.cues).filter((c) => c.kind === 'media');
    expect(media.map((c) => [c.block, c.kind === 'media' && c.media])).toEqual([
      ['b-video', 'video'],
      ['b-lesson', 'lesson'],
    ]);
    expect((await list()).items).toEqual([]);
  });

  it('Listen adds the lesson; the caption’s Undo takes it out again, for good', async () => {
    const r = await add('b-lesson', lessonAdd);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json).toMatchObject({ added: true, item: { blockId: 'b-lesson', kind: 'lesson', title: 'Sort the shapes', durationSec: 240, source: 'listen', state: 'waiting', gone: false } });
    expect((await list()).waiting).toBe(1);
    expect((await undo('b-lesson', lessonAdd)).json).toEqual({ undone: true });
    expect(await list()).toMatchObject({ items: [], waiting: 0 });
    // The add sent again after its Undo (a lost reply retried) changes nothing: an Undo is final.
    const again = await add('b-lesson', lessonAdd);
    expect(again.json).toMatchObject({ added: false, item: { state: 'undone' } });
    expect((await list()).items).toEqual([]);
    expect((await undo('b-lesson', lessonAdd)).json).toEqual({ undone: false });
  });

  it('the video she let pass is added; a send again is the same add; the end-of-note read lists it', async () => {
    const r = await add('b-video', videoAdd);
    expect(r.json).toMatchObject({ added: true, item: { blockId: 'b-video', kind: 'video', title: 'MR murmur', durationSec: 258, state: 'waiting' } });
    const again = await add('b-video', videoAdd);
    expect(again.json).toEqual(r.json);
    // Another add of the same video (Listen passing it on a second listen) finds it waiting: nothing changes, and its Undo undoes nothing.
    const second = randomUUID();
    expect((await add('b-video', second)).json).toMatchObject({ added: false, item: { state: 'waiting' } });
    expect((await undo('b-video', second)).json).toEqual({ undone: false });
    const id = await idOf(doctor);
    expect((await sql`select count(*)::int as n from learning.watch_later where doctor_id = ${id} and topic_slug = ${slug} and block_id = 'b-video'`)[0]!.n).toBe(1);
    const end = await list();
    expect(end).toMatchObject({ topic: slug, waiting: 1, limit: 200 });
    expect(end.items.map((i) => [i.blockId, i.state, i.gone])).toEqual([['b-video', 'waiting', false]]);
  });

  it('another doctor can neither see nor change her list, nor use her add id', async () => {
    expect((await list(resident)).items).toEqual([]);
    expect((await call('POST', `${W}/b-video/watched`, undefined, resident)).status).toBe(404);
    expect((await call('DELETE', `${W}/b-video`, undefined, resident)).json).toEqual({ removed: true });
    expect((await undo('b-video', videoAdd, resident)).json).toEqual({ undone: false });
    expect((await add('b-video', videoAdd, 'tap', resident)).status).toBe(409);
    expect((await list()).items.map((i) => i.state)).toEqual(['waiting']);
  });

  it('refuses a block that is not a video or lesson of the live note, a note that is not live, and no sign-in', async () => {
    const notIn = await add('b-nowhere', randomUUID());
    expect([notIn.status, notIn.json.error.code, notIn.json.error.issues[0].path]).toEqual([400, 'VALIDATION_FAILED', 'blockId']);
    expect((await add('b-definition', randomUUID(), 'tap')).status).toBe(400);
    expect((await call('PUT', `/v1/learning/topics/no-such-note-${run}/watch-later/b-video`, { id: randomUUID(), source: 'tap' }, doctor)).status).toBe(404);
    expect((await call('GET', `/v1/learning/topics/no-such-note-${run}/watch-later`, undefined, doctor)).status).toBe(404);
    expect((await call('PUT', `${W}/b-video`, { id: randomUUID(), source: 'auto' }, doctor)).status).toBe(400);
    expect((await call('GET', W, undefined, '')).status).toBe(401);
  });

  it('an Undo that comes before its add is kept, and the add then changes nothing', async () => {
    const early = randomUUID();
    expect((await undo('b-lesson', early, resident)).json).toEqual({ undone: true });
    expect((await add('b-lesson', early, 'listen', resident)).json).toMatchObject({ added: false, item: { state: 'undone', title: 'Sort the shapes' } });
    expect((await list(resident)).items).toEqual([]);
    // Nothing was written for it: the add id is kept apart from the items.
    expect((await sql`select count(*)::int as n from learning.watch_later where add_id = ${early}`)[0]!.n).toBe(0);
  });

  it('an early Undo over an item she undid sticks, and a late retry of an undone add after a newer add changes nothing (M1)', async () => {
    // Her lesson was undone above. A second listen: the Undo of the new add arrives before the add.
    const early = randomUUID();
    expect((await undo('b-lesson', early)).json).toEqual({ undone: true });
    expect((await add('b-lesson', early)).json).toMatchObject({ added: false, item: { state: 'undone' } });
    expect(await states('b-lesson')).toEqual([]);
    // A newer add puts the lesson back; then the first, undone add is retried late (a lost reply): nothing changes.
    const newer = randomUUID();
    expect((await add('b-lesson', newer, 'tap')).json).toMatchObject({ added: true, item: { state: 'waiting' } });
    expect((await add('b-lesson', lessonAdd)).json).toMatchObject({ added: false, item: { state: 'waiting', source: 'tap' } });
    expect((await undo('b-lesson', lessonAdd)).json).toEqual({ undone: false });
    expect(await states('b-lesson')).toEqual(['waiting']);
    // Undo of the newer add takes it out; retried afterwards, the add stays out.
    expect((await undo('b-lesson', newer)).json).toEqual({ undone: true });
    expect((await add('b-lesson', newer, 'tap')).json).toMatchObject({ added: false, item: { state: 'undone' } });
    expect(await states('b-lesson')).toEqual([]);
  });

  it('holds 200 waiting at most; one waiting already is never refused', async () => {
    const id = await idOf(resident);
    await sql`insert into learning.watch_later (doctor_id, topic_slug, block_id, add_id, kind, media_ref, title, duration_sec, topic_version, source, state, added_at, state_at)
      select ${id}, 'other-note-' || n, 'b-video', gen_random_uuid(), 'video', 'v', 'A video', 60, 1, 'tap', 'waiting', now(), now() from generate_series(1, 199) n`;
    expect((await add('b-video', randomUUID(), 'tap', resident)).json.item.state).toBe('waiting');
    const over = await add('b-lesson', randomUUID(), 'tap', resident);
    expect([over.status, over.json.error.code]).toEqual([409, 'WATCH_LATER_LIMIT']);
    expect((await add('b-video', randomUUID(), 'listen', resident)).json).toMatchObject({ added: false });
    await sql`delete from learning.watch_later where doctor_id = ${id} and topic_slug like 'other-note-%'`;
  });

  it('she marks the video watched: My marks no longer shows it waiting', async () => {
    const r = await call('POST', `${W}/b-video/watched`, undefined, doctor);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.item).toMatchObject({ blockId: 'b-video', state: 'watched', watchedAt: expect.any(String) });
    // Again: the same answer.
    expect((await call('POST', `${W}/b-video/watched`, undefined, doctor)).json.item.watchedAt).toBe(r.json.item.watchedAt);
    const marks = await list();
    expect(marks.waiting).toBe(0);
    expect(marks.items.map((i) => [i.blockId, i.state])).toEqual([['b-video', 'watched']]);
    // Undoing the add after she watched it changes nothing: her later act wins.
    expect((await undo('b-video', videoAdd)).json).toEqual({ undone: false });
    // An item that is not in her list cannot be marked.
    expect((await call('POST', `${W}/b-lesson/watched`, undefined, doctor)).status).toBe(404);
  });

  it('a later add of a watched video puts it back waiting; its Undo makes it watched again', async () => {
    const back = randomUUID();
    expect((await add('b-video', back, 'tap')).json).toMatchObject({ added: true, item: { state: 'waiting', source: 'tap' } });
    expect((await undo('b-video', back)).json).toEqual({ undone: true });
    expect((await list()).items.map((i) => [i.blockId, i.state])).toEqual([['b-video', 'watched']]);
  });

  it('an Undo that arrives before its add over a watched item keeps it watched, in either order (M1)', async () => {
    const early = randomUUID();
    expect((await undo('b-video', early)).json).toEqual({ undone: true });
    expect((await add('b-video', early)).json).toMatchObject({ added: false, item: { state: 'watched' } });
    expect((await undo('b-video', early)).json).toEqual({ undone: false });
    expect((await list()).items.map((i) => [i.blockId, i.state])).toEqual([['b-video', 'watched']]);
  });

  it('a republish that drops the lesson and the video keeps her items, marked gone; she can remove one', async () => {
    expect((await add('b-lesson', randomUUID(), 'tap')).json.item.state).toBe('waiting');
    const p = await republishWithout(['b-video', 'b-lesson']);
    expect(p.status, JSON.stringify(p.json)).toBe(200);
    const after = await list();
    expect(after.version).toBeGreaterThan(1);
    expect(after.items.map((i) => [i.blockId, i.state, i.gone, i.title])).toEqual([
      ['b-video', 'watched', true, 'MR murmur'],
      ['b-lesson', 'waiting', true, 'Sort the shapes'],
    ]);
    expect(after.waiting).toBe(1);
    // What the live note no longer has cannot be added again.
    expect((await add('b-lesson', randomUUID(), 'tap')).status).toBe(400);
    expect((await call('DELETE', `${W}/b-lesson`, undefined, doctor)).json).toEqual({ removed: true });
    expect((await list()).items.map((i) => i.blockId)).toEqual(['b-video']);
    // Put back, the block is hers again, not gone.
    expect((await publish(note())).status).toBe(200);
    expect((await list()).items.map((i) => [i.blockId, i.gone])).toEqual([['b-video', false]]);
    // An early Undo over the lesson she removed sticks too: the add after it does not put it back (M1).
    const early = randomUUID();
    expect((await undo('b-lesson', early)).json).toEqual({ undone: true });
    expect((await add('b-lesson', early)).json).toMatchObject({ added: false, item: { state: 'removed' } });
    expect((await list()).items.map((i) => i.blockId)).toEqual(['b-video']);
  });

  it('a republish that puts another video at the block: Undo never carries "watched" across; a gone waiting item is replaced (M2)', async () => {
    expect((await publish(note([], true))).status).toBe(200);
    expect((await list()).items.map((i) => [i.blockId, i.state, i.gone, i.title])).toEqual([['b-video', 'watched', true, 'MR murmur']]);
    // She adds the new video over the one she watched; its Undo leaves it out, not watched (she never saw this one).
    const over = randomUUID();
    expect((await add('b-video', over, 'tap')).json).toMatchObject({ added: true, item: { state: 'waiting', gone: false, title: 'Mid-systolic click', durationSec: 90 } });
    expect((await undo('b-video', over)).json).toEqual({ undone: true });
    expect((await list()).items).toEqual([]);
    // The old video comes back and waits; a republish changes it again, so the waiting item reads gone.
    expect((await publish(note())).status).toBe(200);
    expect((await add('b-video', randomUUID())).json).toMatchObject({ added: true, item: { title: 'MR murmur', state: 'waiting' } });
    expect((await publish(note([], true))).status).toBe(200);
    expect((await list()).items.map((i) => [i.state, i.gone])).toEqual([['waiting', true]]);
    // Listen passing the new video adds it: the gone item is replaced, not kept as "already" waiting.
    const now = randomUUID();
    expect((await add('b-video', now)).json).toMatchObject({ added: true, item: { title: 'Mid-systolic click', gone: false, state: 'waiting' } });
    const after = await list();
    expect([after.waiting, after.items.map((i) => [i.title, i.gone])]).toEqual([1, [['Mid-systolic click', false]]]);
    // Its Undo takes it out (what it replaced was waiting: nothing is carried back).
    expect((await undo('b-video', now)).json).toEqual({ undone: true });
    expect((await list()).waiting).toBe(0);
  });

  it('the caption’s Undo is never the call the write guard refuses (L1)', async () => {
    const id = randomUUID();
    expect((await add('b-lesson', id, 'tap', resident)).status).toBe(200);
    let refused = 0;
    for (let i = 0; i < 61 && !refused; i++) if ((await call('DELETE', `${W}/b-nowhere`, undefined, resident)).status === 429) refused = i + 1;
    expect(refused).toBeGreaterThan(0);
    expect((await undo('b-lesson', id, resident)).json).toEqual({ undone: true });
    expect((await list(resident)).items.map((i) => i.blockId)).not.toContain('b-lesson');
  });
});
