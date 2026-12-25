import { randomUUID } from 'node:crypto';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { addDays } from '@skillrx/contracts';
import { LearningService } from '../src/modules/learning/service/learning.service';
import { ProgressService } from '../src/modules/learning/service/progress.service';
import { READING_GATE, type ReadingGate } from '../src/platform/reading';
import { app, call, doc, doctor, type Json, listenSuite, manifest, publish, resident, run, settle, signIn, slug, url } from './listen-harness';

const sql = postgres(url, { max: 1, onnotice: () => undefined });
listenSuite({ sql, migrate: () => runMigrations(url) });
afterAll(async () => {
  await sql.end();
});

/**
 * Spoken answers, resume and the finish by listening (R1-25 P5; server plan §5 and §6, v2 L6), the server's narrative:
 * a doctor listens to a published note → answers its check aloud (recorded as voice and not asked, counted and graded
 * like a tap, a plain miss card when wrong) → a replay changes nothing → spoken answers to what the script never asks
 * are refused → stops mid-section → the note's state says "Resume listening from" that section and sentence → resumes
 * → listens to the end → Finish topic is accepted on the listen place alone. A second doctor who jumps to the last
 * sentence is not taken to have finished. No test reads an exact wall-clock time.
 */

const L = `/v1/learning/topics/${slug}`;
const fastPhone = `+9190${run}`;
const iso = (ms = 0) => new Date(Date.now() + ms).toISOString();
const save = (token: string, b: Json) => call('PUT', `${L}/listen-place`, { voice: 'standard', at: iso(), sentAt: iso(), ...b }, token);
const answer = (token: string, b: Json) => call('POST', `${L}/attempts`, { attemptId: randomUUID(), phase: 'note', ...b }, token);
const state = async (token: string) => (await call('GET', `${L}/state`, undefined, token)).json;
const idOf = async (token: string) => (await call('GET', '/v1/me', undefined, token)).json.id as string;
/** The reach clock (domain/reach.ts) a minute on, as if the doctor had listened that long: up to six blocks a save. */
const minuteOn = (id: string) => sql`update learning.positions set furthest_at = now() - interval '61 seconds' where doctor_id = ${id} and topic_slug = ${slug}`;

type Section = { id: string; title: string; sentences: Array<{ id: string; block: string }> };
let sections: Section[] = [];
let attemptId = '';

describe('a doctor answers aloud, stops, resumes from the same sentence and finishes the note by listening', () => {
  it('the note is published and its Listen script built', async () => {
    expect((await publish(doc())).status).toBe(200);
    await settle();
    const { status, m } = await manifest(doctor);
    expect(status).toBe(200);
    sections = m!.sections.map((s) => ({ id: s.id, title: s.title, sentences: s.sentences.map((x) => ({ id: x.id, block: x.block })) }));
    expect(sections.length).toBeGreaterThanOrEqual(2);
    expect(m!.sections.flatMap((s) => s.cues).some((c) => c.kind === 'check' && c.questionId === 'q-definition')).toBe(true);
  });

  it('a check answered aloud is recorded as voice and not asked, graded and counted like a tap', async () => {
    attemptId = randomUUID();
    const r = await answer(doctor, { attemptId, questionId: 'q-definition', chosen: 'A', confidence: 'unasked', source: 'voice' });
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    // A is wrong (B is right): graded by the server against the live key.
    expect(r.json.attempt).toMatchObject({ questionId: 'q-definition', source: 'voice', confidence: 'unasked', counted: true, correct: false });
    expect(r.json.correctOption).toBe('B');
    const id = await idOf(doctor);
    const [row] = await sql`select source, confidence, counted from learning.attempts where id = ${attemptId}`;
    expect(row).toMatchObject({ source: 'voice', confidence: 'unasked', counted: true });
    // Its margin mark is the same as a tap's.
    expect((await state(doctor)).marks.length).toBeGreaterThan(0);
    // A wrong spoken answer makes a plain miss card (priority 1), never a confident one (priority 0).
    const cards = await sql`select priority, sure from learning.cards where doctor_id = ${id} and source_kind = 'question' and source_id = 'q-definition'`;
    expect(cards).toEqual([{ priority: 1, sure: false }]);
  });

  it('a replay gets the verdict it was given; the same id as a tap is a conflict', async () => {
    const again = await answer(doctor, { attemptId, questionId: 'q-definition', chosen: 'A', confidence: 'unasked', source: 'voice' });
    expect(again.status).toBe(200);
    expect(again.json.attempt).toMatchObject({ source: 'voice', confidence: 'unasked', counted: true });
    expect((await sql`select count(*)::int as n from learning.attempts where id = ${attemptId}`)[0]!.n).toBe(1);
    expect((await answer(doctor, { attemptId, questionId: 'q-definition', chosen: 'A', confidence: 'sure', source: 'tap' })).status).toBe(409);
    // The first answer counts, whichever way it was given: a later tap is practice.
    const tap = await answer(doctor, { questionId: 'q-definition', chosen: 'B', confidence: 'guess' });
    expect(tap.json.attempt).toMatchObject({ source: 'tap', counted: false });
  });

  it('refuses a spoken answer that is not to a check of this note, and a spoken Sure or Guess', async () => {
    // Not a question of this note (another note's): refused, nothing recorded.
    const other = await answer(doctor, { questionId: 'q-fuo-definition', chosen: 'A', confidence: 'unasked', source: 'voice' });
    expect(other.status).toBe(404);
    expect((await sql`select count(*)::int as n from learning.attempts where question_id = 'q-fuo-definition' and topic_slug = ${slug}`)[0]!.n).toBe(0);
    // A case step's question is a check the script asks aloud too; its warm-up is never spoken.
    expect((await answer(doctor, { questionId: 'q-order', chosen: 'A', confidence: 'unasked', source: 'voice', phase: 'warmup' })).status).toBe(400);
    const step = await answer(doctor, { questionId: 'q-order', chosen: 'A', confidence: 'unasked', source: 'voice' });
    expect(step.json.attempt).toMatchObject({ source: 'voice', correct: true, counted: true });
    expect((await answer(doctor, { questionId: 'q-definition', chosen: 'A', confidence: 'sure', source: 'voice' })).status).toBe(400);
    expect((await answer(doctor, { questionId: 'q-definition', chosen: 'A', confidence: 'unasked' })).status).toBe(400);
  });

  it('stops mid-section: the place is kept and the note state says resume from that section and sentence', async () => {
    const s = sections[1]!;
    const mid = s.sentences[Math.floor(s.sentences.length / 2)]!;
    const r = await save(doctor, { sectionId: s.id, sentenceId: mid.id });
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.place).toMatchObject({ sectionId: s.id, sentenceId: mid.id, voice: 'standard', finishedAt: null });
    // A doctor who has only listened gets a reach (the meter's stop is capped by it), on a reading place opened for it
    // at the note's first block: listening never moves where the reader opens.
    expect(r.json.furthestBlockId).not.toBeNull();
    const st = await state(doctor);
    expect(st.listening).toMatchObject({ sectionId: s.id, sectionTitle: s.title, sentenceId: mid.id, voice: 'standard' });
    expect(st.position).toMatchObject({ blockId: 'h-what' });
    expect(st.furthestBlockId).toBe(r.json.furthestBlockId);
    // Listening is a day of study (Today's streak reads it).
    const today = new Date().toISOString().slice(0, 10);
    expect(await app.get(ProgressService).activeDates(await idOf(doctor), 'UTC', addDays(today, -1), addDays(today, 1))).not.toHaveLength(0);
    // An older save from a slow device changes nothing.
    const old = await save(doctor, { sectionId: sections[0]!.id, sentenceId: sections[0]!.sentences[0]!.id, at: iso(-60_000) });
    expect(old.json.place.sentenceId).toBe(mid.id);
  });

  it('refuses a place that is not the live script’s', async () => {
    const [a, b] = sections;
    expect((await save(doctor, { sectionId: a!.id, sentenceId: b!.sentences[0]!.id })).status).toBe(400);
    expect((await save(doctor, { sectionId: 'h-nowhere', sentenceId: a!.sentences[0]!.id })).status).toBe(400);
    expect((await call('PUT', `/v1/learning/topics/no-such-note/listen-place`, { sectionId: '', sentenceId: 'x:1', voice: 'standard', at: iso(), sentAt: iso() }, doctor)).status).toBe(404);
    expect((await call('PUT', `${L}/listen-place`, { sectionId: '', sentenceId: 'x:1', voice: 'standard', at: iso(), sentAt: iso() }, '')).status).toBe(401);
  });

  it('Finish is refused before the end', async () => {
    expect((await call('POST', `${L}/complete`, {}, doctor)).json.error.code).toBe('TOPIC_NOT_READ');
  });

  it('resumes and listens to the end; the end is kept only on the last sentence with reach there', async () => {
    const id = await idOf(doctor);
    const last = sections.flatMap((s) => s.sentences.map((x) => ({ section: s.id, ...x }))).at(-1)!;
    // "finished" on a sentence that is not the last is a place, not an end.
    const early = await save(doctor, { sectionId: sections[1]!.id, sentenceId: sections[1]!.sentences.at(-1)!.id, finished: true });
    expect(early.json.place.finishedAt).toBeNull();
    // Section by section, a minute of listening each. The last sentence is sent as it comes, the reach clock left alone
    // (review M2): she got there faster than reach may move, so it is kept as her place, not yet as the end.
    for (const s of sections.slice(1)) {
      for (const x of [s.sentences[0], s.sentences.at(-1)]) {
        if (!x) continue;
        if (x.id !== last.id) await minuteOn(id);
        const r = await save(doctor, { sectionId: s.id, sentenceId: x.id, finished: x.id === last.id });
        expect(r.status, JSON.stringify(r.json)).toBe(200);
      }
    }
    const [place] = await sql`select sentence_id, finished_at from learning.listen_places where doctor_id = ${id} and topic_slug = ${slug}`;
    expect(place).toMatchObject({ sentence_id: last.id, finished_at: null });
    // The closing takes her another minute; from here on the clock only moves forward (the service, at a later "now").
    const r = await app.get(LearningService).saveListenPlace(id, slug, { sectionId: last.section, sentenceId: last.id, voice: 'standard', at: iso(60_000), sentAt: iso(60_000), finished: true }, new Date(Date.now() + 60_000));
    expect(r.place.finishedAt).not.toBeNull();
    // Finished on the last sentence: nothing to resume.
    expect((await state(doctor)).listening).toBeNull();
  });

  it('the end is kept by the stop save after it and by a section replayed after it; Finish is accepted (review M1)', async () => {
    const id = await idOf(doctor);
    const learning = app.get(LearningService);
    const last = sections.at(-1)!;
    const later = (ms: number) => ({ at: iso(ms), sentAt: iso(ms), now: new Date(Date.now() + ms) });
    const ended = (await sql`select finished_at from learning.listen_places where doctor_id = ${id} and topic_slug = ${slug}`)[0]!.finished_at as Date;
    expect(ended).not.toBeNull();
    // The player's stop (or background) save, on the last sentence, without `finished`.
    const t1 = later(61_000);
    const stop = await learning.saveListenPlace(id, slug, { sectionId: last.id, sentenceId: last.sentences.at(-1)!.id, voice: 'standard', at: t1.at, sentAt: t1.sentAt }, t1.now);
    expect(stop.place.finishedAt).toBe(ended.toISOString());
    expect((await state(doctor)).listening).toBeNull();
    // She replays the first section she liked: the place moves there, the end stays, and resume offers that section.
    const s = sections[1]!;
    const t2 = later(62_000);
    const replay = await learning.saveListenPlace(id, slug, { sectionId: s.id, sentenceId: s.sentences[0]!.id, voice: 'standard', at: t2.at, sentAt: t2.sentAt }, t2.now);
    expect(replay.place).toMatchObject({ sectionId: s.id, finishedAt: ended.toISOString() });
    expect((await state(doctor)).listening).toMatchObject({ sectionId: s.id, sentenceId: s.sentences[0]!.id });
    // Listening to the end proves reading: Finish topic is accepted on the listen place alone (the reading place is not
    // at the end).
    const [pos] = await sql`select block_id from learning.positions where doctor_id = ${id} and topic_slug = ${slug}`;
    expect(['b-summary', 'b-algorithm']).not.toContain(pos!.block_id);
    const done = await app.get(ProgressService).complete(id, slug, {}, later(63_000).now);
    expect(done.completedAt).toBeTruthy();
    expect((await state(doctor)).completedAt).not.toBeNull();
  });

  it('a doctor listening faster than the reach clock gets her end at Finish, once the clock allows it (review M2)', async () => {
    // No reach clock is moved back: every save is sent as it comes. Times are only ever moved forward, to when she taps.
    const fast = await signIn(fastPhone);
    const id = await idOf(fast);
    const { m } = await manifest(fast);
    const said = m!.sections.flatMap((s) => s.sentences.map((x) => ({ section: s.id, id: x.id, block: x.block })));
    const last = said.at(-1)!;
    // One save per section start and its last sentence, back to back, at 2× and faster.
    for (const s of m!.sections) {
      for (const x of [s.sentences[0], s.sentences.at(-1)]) {
        if (!x) continue;
        const r = await save(fast, { sectionId: s.id, sentenceId: x.id, finished: x.id === last.id });
        expect(r.status, JSON.stringify(r.json)).toBe(200);
        // The clock trails her: the last sentence is saved as a place, not yet as an end.
        if (x.id === last.id) expect(r.json.place.finishedAt).toBeNull();
      }
    }
    // Tapped at once, Finish is refused: reach is still behind the last block.
    expect((await call('POST', `${L}/complete`, {}, fast)).json.error.code).toBe('TOPIC_NOT_READ');
    // A little later (the clock gains a block every 10 s), Finish takes the stored last-sentence place as the end.
    const progress = app.get(ProgressService);
    let done: Date | null = null;
    for (let i = 1; i <= 4 && !done; i++) {
      const r = await progress.complete(id, slug, {}, new Date(Date.now() + i * 60_000)).catch((e: { code?: string }) => {
        expect(e.code).toBe('TOPIC_NOT_READ');
        return null;
      });
      if (r) done = new Date(r.completedAt);
    }
    expect(done).not.toBeNull();
    const [place] = await sql`select sentence_id, finished_at from learning.listen_places where doctor_id = ${id} and topic_slug = ${slug}`;
    expect(place).toMatchObject({ sentence_id: last.id });
    expect(place!.finished_at).not.toBeNull();
    const [pos] = await sql`select furthest_block_id from learning.positions where doctor_id = ${id} and topic_slug = ${slug}`;
    expect(pos!.furthest_block_id).toBe(last.block);
  });

  it('a doctor who jumps to the last sentence has not finished: saved as a place, and Finish is refused', async () => {
    const { m } = await manifest(resident);
    const s = m!.sections.at(-1)!;
    const r = await save(resident, { sectionId: s.id, sentenceId: s.sentences.at(-1)!.id, finished: true });
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.place.finishedAt).toBeNull();
    expect((await state(resident)).listening).toMatchObject({ sectionId: s.id });
    expect((await call('POST', `${L}/complete`, {}, resident)).json.error.code).toBe('TOPIC_NOT_READ');
  });
  it('a spoken answer is gated by listening’s stop rule (review L2)', async () => {
    const gate = app.get<ReadingGate>(READING_GATE);
    const spy = vi.spyOn(gate, 'record');
    try {
      const r = await answer(resident, { questionId: 'q-definition', chosen: 'B', confidence: 'unasked', source: 'voice' });
      expect(r.status, JSON.stringify(r.json)).toBe(200);
      expect(spy.mock.calls.at(-1)![1]).toMatchObject({ mode: 'listen' });
      expect(spy.mock.calls.at(-1)![1].sectionIds).not.toHaveLength(0);
      await answer(resident, { questionId: 'q-definition', chosen: 'B', confidence: 'guess' });
      expect(spy.mock.calls.at(-1)![1].mode).toBeUndefined();
    } finally {
      spy.mockRestore();
    }
  });

  it('while a republished note’s script is being built, a spoken answer is taken and a save is told to retry (review L1)', async () => {
    expect((await publish(doc(slug, (d) => (d.blocks.find((b: Json) => b.id === 'b-cycle').content = [{ text: 'Listen twice, then check.' }])))).status).toBe(200);
    // Not scripted yet: a real spoken answer to a case step is recorded, not refused for good.
    const step = await answer(resident, { questionId: 'q-order', chosen: 'A', confidence: 'unasked', source: 'voice' });
    expect(step.status, JSON.stringify(step.json)).toBe(200);
    expect(step.json.attempt).toMatchObject({ source: 'voice', counted: true });
    // A listen-place save is 404 "not ready" (the app retries), nothing written.
    const s = sections[1]!;
    const r = await save(doctor, { sectionId: s.id, sentenceId: s.sentences[0]!.id });
    expect(r.status).toBe(404);
    await settle();
    // Built: the save is taken, and a save in the new version asks for the end again (an end is kept per version).
    // (Later than the M1 step's saves, which ran a minute ahead.)
    const v = await app
      .get(LearningService)
      .saveListenPlace(await idOf(doctor), slug, { sectionId: s.id, sentenceId: s.sentences[0]!.id, voice: 'standard', at: iso(120_000), sentAt: iso(120_000) }, new Date(Date.now() + 120_000));
    expect(v.place.finishedAt).toBeNull();
    expect(v.place.version).toBeGreaterThan(1);
  });
});

describe('the meter counts only real time at a session start (R1-181, the bug found in the app build’s UX walk)', () => {
  it('a fresh day: a listen-place save counts nothing, then 60 s of listening and a save 3 s later count 63 s', async () => {
    // Before R1-181 the save counted a full minute, and on a 2-minute free day listening stopped after about 63 s.
    const token = await signIn(`+91967${run.slice(1)}`);
    const id = await idOf(token);
    const used = async () => (await call('GET', '/v1/meter', undefined, token)).json.meter.usedSeconds as number;
    /** The doctor's counting cursor `s` seconds back: as if that much time had passed since the last charge. */
    const passed = (s: number) => sql`update billing.meter_days set last_beat_at = now() - make_interval(secs => ${s}), starts_at = least(starts_at, now() - make_interval(secs => ${s})) where doctor_id = ${id} and starts_at <= now() and ends_at > now()`;
    const { m } = await manifest(token);
    const s = m!.sections[0]!;
    expect((await save(token, { sectionId: s.id, sentenceId: s.sentences[0]!.id })).status).toBe(200);
    expect(await used()).toBe(0);
    const [day] = await sql`select last_beat_at from billing.meter_days where doctor_id = ${id}`;
    expect(day!.last_beat_at).not.toBeNull(); // the session's start is kept as the cursor
    for (let i = 0; i < 2; i++) {
      await passed(30);
      const b = await call('POST', '/v1/meter/consume', { beatId: randomUUID(), topicSlug: slug, blockId: s.sentences[0]!.block, seconds: 30, mode: 'listen' }, token);
      expect(b.status, JSON.stringify(b.json)).toBe(200);
    }
    await passed(3);
    expect((await save(token, { sectionId: s.id, sentenceId: s.sentences[1]!.id })).status).toBe(200);
    expect(await used()).toBe(63);
    // A five-minute pause (a phone call), then play resumes: the place save on resuming counts nothing (review M1),
    // and the next listen beat counts its 30 s again.
    await passed(300);
    expect((await save(token, { sectionId: s.id, sentenceId: s.sentences[0]!.id })).status).toBe(200);
    expect(await used()).toBe(63);
    await passed(30);
    const b = await call('POST', '/v1/meter/consume', { beatId: randomUUID(), topicSlug: slug, blockId: s.sentences[0]!.block, seconds: 30, mode: 'listen' }, token);
    expect(b.status, JSON.stringify(b.json)).toBe(200);
    expect(await used()).toBe(93);
  });
});
