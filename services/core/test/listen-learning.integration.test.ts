import { randomUUID } from 'node:crypto';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, describe, expect, it } from 'vitest';
import { addDays } from '@skillrx/contracts';
import { ProgressService } from '../src/modules/learning/service/progress.service';
import { app, call, doc, doctor, type Json, listenSuite, manifest, publish, resident, settle, slug, url } from './listen-harness';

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

  it('resumes, listens to the end, and the end is kept only on the last sentence with reach there', async () => {
    const id = await idOf(doctor);
    const last = sections.flatMap((s) => s.sentences.map((x) => ({ section: s.id, ...x }))).at(-1)!;
    // "finished" on a sentence that is not the last is a place, not an end.
    const early = await save(doctor, { sectionId: sections[1]!.id, sentenceId: sections[1]!.sentences.at(-1)!.id, finished: true });
    expect(early.json.place.finishedAt).toBeNull();
    // Section by section, a minute of listening each, to the last sentence.
    for (const s of sections.slice(1)) {
      for (const x of [s.sentences[0], s.sentences.at(-1)]) {
        if (!x) continue;
        await minuteOn(id);
        const r = await save(doctor, { sectionId: s.id, sentenceId: x.id, finished: x.id === last.id });
        expect(r.status, JSON.stringify(r.json)).toBe(200);
      }
    }
    const [place] = await sql`select sentence_id, finished_at from learning.listen_places where doctor_id = ${id} and topic_slug = ${slug}`;
    expect(place!.sentence_id).toBe(last.id);
    expect(place!.finished_at).not.toBeNull();
    // Finished: nothing to resume.
    expect((await state(doctor)).listening).toBeNull();
  });

  it('listening to the end proves reading: Finish topic is accepted on the listen place', async () => {
    const id = await idOf(doctor);
    // The reading place is not at the end: only the listen place proves it.
    const [pos] = await sql`select block_id from learning.positions where doctor_id = ${id} and topic_slug = ${slug}`;
    expect(['b-summary', 'b-algorithm']).not.toContain(pos!.block_id);
    const r = await call('POST', `${L}/complete`, {}, doctor);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect((await state(doctor)).completedAt).not.toBeNull();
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
});
