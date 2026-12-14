import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Backlinks, ConceptCardMade, ConceptPlaces, RecallCard, RecallToday, TERMS_VERSION, TopicLearningState, TopicRead } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ConceptsService } from '../src/modules/content/service/concepts.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `concept-med-${run}`;
const note = (k: string) => `cl-${k}-${run}`;
/** Concept slugs are one per database (the home's key), so each run has its own. */
const X = `cx-${run}`;
const Y = `cy-${run}`;
const Z = `cz-${run}`;
/** A second book, of another subject (the other doctor's). */
const obgBook = `concept-obg-${run}`;
const A = '/v1/admin/content';

/** The fixture note under another slug; `teach` declares concepts on its definition block. */
const doc = (slug: string, edit: (d: Json) => void = () => undefined, teach: Array<{ slug: string; definition: string }> = []): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, book, title: `Note ${slug}` });
  if (teach.length) d.concepts = teach.map((t) => ({ slug: t.slug, name: `Name of ${t.slug}`, definition: t.definition, block: 'b-definition' }));
  edit(d);
  return d;
};
/** B links X in its cycle paragraph and its second question names X. */
const linksX = (d: Json) => {
  d.blocks.find((b: Json) => b.id === 'b-cycle').content = [{ text: 'Read it, then ' }, { text: 'the concept', concept: X }, { text: ' comes back.' }];
  d.questions.find((q: Json) => q.id === 'q-order').concepts = [X];
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
/** A doctor learning this book's subject (the pilot's), and one learning another. */
let doctor = '';
let doctorId = '';
let other = '';

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body: unknown, tok = admin) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  // A 204 has no body.
  return { status: res.statusCode, json: (res.body ? res.json() : null) as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const draft = async (d: Json) => {
  const imported = await call('POST', `${A}/import`, d);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  return imported.json.draft.contentHash as string;
};
const signOff = (slug: string, contentHash: string) => call('POST', `${A}/topics/${slug}/publish`, { contentHash, note: 'Checked.' });
const publish = async (d: Json) => {
  const p = await signOff(d.topic.slug, await draft(d));
  expect(p.status, JSON.stringify(p.json)).toBe(200);
};
/** The note read, checked against its contract as the app checks it. */
const read = async (slug: string) => {
  const r = await call('GET', `/v1/topics/${slug}`, undefined);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return TopicRead.parse(r.json);
};
/** Her state in a note, checked against its contract. */
const state = async (slug: string, tok = doctor) => {
  const r = await call('GET', `/v1/learning/topics/${slug}/state`, undefined, tok);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return TopicLearningState.parse(r.json);
};
const saveCard = (slug = X, tok = doctor) => call('POST', `/v1/cards/concepts/${slug}`, undefined, tok);
const undoCard = (id: string, tok = doctor) => call('DELETE', `/v1/cards/${id}`, undefined, tok);
const recallToday = async () => {
  const r = await call('GET', '/v1/recall/today', undefined, doctor);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json;
};
const homeOf = async (slug: string) => (await sql`select t.slug from content.concept_homes h join content.topics t on t.id = h.topic_id where h.slug = ${slug}`)[0]?.slug ?? null;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91948${run.slice(1)}`] });
  admin = await signIn(`+91948${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Concept Admin' });
  await call('PUT', `${A}/books/${book}`, { title: 'Concept Textbook', edition: '1e', shortLabel: 'CL1', specialtyId: 'general-medicine' });
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Concepts', pages: { from: 1, to: 50 } });
  await call('PUT', `${A}/books/${obgBook}`, { title: 'Concept Obstetrics', edition: '1e', shortLabel: 'CL2', specialtyId: 'obgyn' });
  await call('PUT', `${A}/books/${obgBook}/chapters/1`, { title: 'Concepts too', pages: { from: 1, to: 50 } });
  doctor = await signIn(`+91947${run.slice(1)}`);
  doctorId = (await call('GET', '/v1/me', undefined, doctor)).json.id as string;
  other = await signIn(`+91946${run.slice(1)}`);
  expect((await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, other)).status).toBe(200);
});
afterAll(async () => {
  // This run's notes leave the map (as other suites' do), so later suites plan over their own.
  if (sql)
    await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.slug in ${sql([book, obgBook])})`.catch(() => undefined);
  await app?.close();
  await sql?.end();
});

describe('concept links: a note teaches a concept, others link it, and the link follows its home (R1-20a, R1-20b, R1-20c)', () => {
  it('1. a note signed off declaring a concept is its home; its read offers "Go to section"', async () => {
    await publish(doc(note('a'), undefined, [{ slug: X, definition: 'First words.' }]));
    const a = await read(note('a'));
    // The fixture also links "sample-concept", which no live note teaches: it is left out (plain text).
    expect(a.concepts).toEqual([
      { slug: X, name: `Name of ${X}`, definition: [{ text: 'First words.' }], home: { topic: note('a'), title: `Note ${note('a')}`, section: '1 · What a fixture is', block: 'b-definition' }, here: true },
    ]);
    expect(await homeOf(X)).toBe(note('a'));
  });

  it('2-3. a note linking it reads the peek from its home; its question naming it is recorded', async () => {
    const before = await call('POST', `${A}/validate`, doc(note('b'), linksX));
    // The fixture's own link to "sample-concept" has no home anywhere: reported, and allowed.
    expect(before.json.summary.concepts).toEqual({ declared: [], notYetDefined: ['sample-concept'], taken: [], noLongerDeclared: [] });
    await publish(doc(note('b'), linksX));
    const b = await read(note('b'));
    expect(b.concepts).toEqual([expect.objectContaining({ slug: X, definition: [{ text: 'First words.' }], home: expect.objectContaining({ topic: note('a'), block: 'b-definition' }), here: false })]);
    const rows = await sql`select l.block_id, l.part, l.section, l.line, l.segments, l.topic_segments from content.concept_links l join content.topics t on t.id = l.topic_id where t.slug = ${note('b')} and l.slug = ${X}`;
    expect(rows).toEqual([{ block_id: 'b-cycle', part: null, section: '1 · What a fixture is', line: 'Read it, then the concept comes back.', segments: null, topic_segments: ['resident', 'pg'] }]);
    expect(await sql`select question_id from content.concept_questions q join content.topics t on t.id = q.topic_id where t.slug = ${note('b')}`).toEqual([{ question_id: 'q-order' }]);
    const c = await call('POST', `${A}/validate`, doc(note('b'), (d) => {
      linksX(d);
      d.blocks.find((x: Json) => x.id === 'b-cycle').content.push({ text: ' and more', concept: Y });
    }));
    expect(c.json.summary.concepts.notYetDefined).toEqual(['sample-concept', Y]);
  });

  it('4. two wrong counted answers to questions naming it count on every note that links or teaches it (R1-20b)', async () => {
    // B signed off again with its other question naming X too (still one link).
    await publish(doc(note('b'), (d) => {
      linksX(d);
      d.questions.find((q: Json) => q.id === 'q-definition').concepts = [X];
    }));
    const ask = async (questionId: string, phase: 'warmup' | 'note', chosen: string) => {
      const r = await call('POST', `/v1/learning/topics/${note('b')}/attempts`, { attemptId: randomUUID(), questionId, phase, chosen, confidence: 'sure' }, doctor);
      expect(r.status, JSON.stringify(r.json)).toBe(200);
    };
    const row = { slug: X, missed: 0, right: 0, carded: false, homeInYourBook: true, opensNow: true };
    expect((await state(note('b'))).concepts).toEqual([row]);
    await ask('q-order', 'warmup', 'A');
    expect((await state(note('b'))).concepts).toEqual([{ ...row, right: 1 }]);
    // The note's counted answer counts over the warm-up's.
    await ask('q-order', 'note', 'B');
    await ask('q-definition', 'note', 'A');
    expect((await state(note('b'))).concepts).toEqual([{ ...row, missed: 2 }]);
    // On its home note too; the fixture's "sample-concept" has no home and no row.
    expect((await state(note('a'))).concepts).toEqual([{ ...row, missed: 2 }]);
    // Another doctor: nothing answered, and she learns another subject, so its home is not in her book.
    expect((await state(note('a'), other)).concepts).toEqual([{ ...row, homeInYourBook: false }]);
    // At today's limit (free time used up, written directly): its home's block, never reached, opens tomorrow.
    const [day] = await sql`select id, used_seconds from billing.meter_days where doctor_id = ${doctorId} and ends_at > now() order by starts_at desc limit 1`;
    await sql`update billing.meter_days set used_seconds = 100000 where id = ${day!.id}`;
    expect((await state(note('b'))).concepts).toEqual([{ ...row, missed: 2, opensNow: false }]);
    await sql`update billing.meter_days set used_seconds = ${day!.used_seconds} where id = ${day!.id}`;
  });

  it('5. Save as card makes one card per concept, kept with its home; Undo deletes it only while unused (R1-20b)', async () => {
    const first = await saveCard();
    expect(first.status, JSON.stringify(first.json)).toBe(200);
    const made = ConceptCardMade.parse(first.json);
    expect(made.created).toBe(true);
    expect((await saveCard()).json).toEqual({ cardId: made.cardId, created: false });
    const [row] = await sql`select topic_slug, source_kind, source_id, priority, front, back, block_type, due_on > current_date - 2 as later from learning.cards where id = ${made.cardId}`;
    expect(row).toEqual({ topic_slug: note('a'), source_kind: 'concept', source_id: X, priority: 3, front: [{ text: `Name of ${X}` }], back: [{ text: 'First words.' }], block_type: null, later: true });
    expect((await state(note('b'))).concepts?.[0]?.carded).toBe(true);
    expect((await saveCard(`cnone-${run}`)).json.error.code).toBe('NOT_FOUND');

    // Another doctor's card reads as none; a card the server made from her answer is not hers to undo.
    expect((await undoCard(made.cardId, other)).status).toBe(404);
    const [fromAnswer] = await sql`select id from learning.cards where doctor_id = ${doctorId} and source_kind = 'question' limit 1`;
    expect((await undoCard(fromAnswer!.id)).json.error.code).toBe('CONFLICT');
    const undone = await undoCard(made.cardId);
    expect(undone.status).toBe(204);
    expect(undone.json).toBeNull();
    expect((await undoCard(made.cardId)).status).toBe(404);
    expect((await state(note('b'))).concepts?.[0]?.carded).toBe(false);

    // Saved again, and due today: recall asks it as a card of its home note.
    const again = ConceptCardMade.parse((await saveCard()).json);
    expect(again).toEqual({ cardId: expect.not.stringMatching(made.cardId), created: true });
    await sql`update learning.cards set due_on = due_on - 2 where id = ${again.cardId}`;
    const today = await recallToday();
    expect(today.cards.find((c: Json) => c.id === again.cardId)).toEqual(
      expect.objectContaining({ topicSlug: note('a'), source: { kind: 'card', id: X }, concept: X, front: [{ text: `Name of ${X}` }], back: [{ text: 'First words.' }], blockType: null, origin: 'note' }),
    );
    // 9. An older build parses the same session as sent: no new kind, and the field it does not know is dropped.
    expect(RecallToday.parse(today).cards.length).toBeGreaterThan(0);
    const previous = RecallToday.extend({ cards: z.array(RecallCard.omit({ concept: true })) }).parse(today);
    expect(previous.cards.find((c) => c.id === again.cardId)).toMatchObject({ source: { kind: 'card', id: X } });
    expect(previous.cards.find((c) => c.id === again.cardId)).not.toHaveProperty('concept');
    // In a session it stays: Undo is refused, the app offers Set aside.
    expect((await undoCard(again.cardId)).json.error.code).toBe('CONFLICT');
  });

  it('6. a second home is refused: at validate and sign-off, and under the lock when two sign-offs race', async () => {
    const third = doc(note('c'), undefined, [{ slug: X, definition: 'Other words.' }]);
    expect((await call('POST', `${A}/validate`, third)).json.summary.concepts.taken).toEqual([{ slug: X, topic: note('a'), title: `Note ${note('a')}` }]);
    const hash = await draft(third);
    expect((await call('GET', `${A}/topics/${note('c')}/draft`, undefined)).json.concepts.taken).toHaveLength(1);
    const refused = await signOff(note('c'), hash);
    expect(refused.status).toBe(400);
    expect(refused.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'concepts.0.slug', message: expect.stringContaining(`already taught in "Note ${note('a')}"`) }] });

    // The early check missed it (as when another sign-off lands between the check and the lock): the key refuses it.
    vi.spyOn(app.get(ConceptsService), 'check').mockResolvedValueOnce({ declared: [X], notYetDefined: [], taken: [], noLongerDeclared: [] });
    const late = await signOff(note('c'), hash);
    expect(late.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'concepts.0.slug' }] });
    expect((await read(note('a'))).concepts?.[0]?.definition).toEqual([{ text: 'First words.' }]);
    expect((await call('GET', `/v1/topics/${note('c')}`, undefined)).status).toBe(404);

    // Two notes declaring one new concept, signed off at once: one wins, the other is refused, never both.
    const [d, e] = [doc(note('d'), undefined, [{ slug: Y, definition: 'D says.' }]), doc(note('e'), undefined, [{ slug: Y, definition: 'E says.' }])];
    const [hd, he] = [await draft(d), await draft(e)];
    const both = await Promise.all([signOff(note('d'), hd), signOff(note('e'), he)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 400]);
    const winner = both[0]!.status === 200 ? note('d') : note('e');
    expect(await homeOf(Y)).toBe(winner);
  });

  it('7. a home signed off again serves its new definition; a draft that gives the concept up warns who links it', async () => {
    // The draft is replaced before sign-off: what is signed off is the replacement, and only its words are served.
    await draft(doc(note('a'), undefined, [{ slug: X, definition: 'Words never signed off.' }]));
    const replaced = await call('PUT', `${A}/topics/${note('a')}/draft`, doc(note('a'), undefined, [{ slug: X, definition: [{ text: 'Second ' }, { text: 'words', italic: true }, { text: '.' }] as unknown as string }]));
    expect(replaced.status, JSON.stringify(replaced.json)).toBe(200);
    expect((await signOff(note('a'), replaced.json.draft.contentHash)).status).toBe(200);
    expect((await read(note('b'))).concepts?.[0]?.definition).toEqual([{ text: 'Second ' }, { text: 'words', italic: true }, { text: '.' }]);
    // Republished rows replace the old version's: one home row, B's one link.
    expect(await sql`select count(*)::int as n from content.concept_homes where slug = ${X}`).toEqual([{ n: 1 }]);
    expect(await sql`select count(*)::int as n from content.concept_links where slug = ${X}`).toEqual([{ n: 1 }]);

    await draft(doc(note('a')));
    const gives = await call('GET', `${A}/topics/${note('a')}/draft`, undefined);
    expect(gives.json.concepts).toMatchObject({ declared: [], noLongerDeclared: [{ slug: X, linkedBy: 1 }] });
    expect((await call('DELETE', `${A}/topics/${note('a')}/draft`, undefined)).status).toBe(200);
  });

  it('8. a withdrawn home takes its concept away: the link reads as plain text, and another note may teach it', async () => {
    expect((await call('POST', `${A}/topics/${note('a')}/withdraw`, { reason: 'A wrong dose in it.' })).status).toBe(200);
    expect((await read(note('b'))).concepts).toEqual([]);
    expect(await homeOf(X)).toBeNull();
    expect(await sql`select count(*)::int as n from content.concept_links l join content.topics t on t.id = l.topic_id where t.slug = ${note('a')}`).toEqual([{ n: 0 }]);
    // Her card is held back with its home; her state lists no concept; it cannot be saved.
    const cardId = (await sql`select id from learning.cards where doctor_id = ${doctorId} and source_kind = 'concept'`)[0]!.id as string;
    expect((await recallToday()).cards.map((c: Json) => c.id)).not.toContain(cardId);
    expect((await state(note('b'))).concepts).toBeUndefined();
    expect((await saveCard()).json.error.code).toBe('NOT_FOUND');
    // C was refused while A taught X; now it can be signed off, and B's link leads there.
    await publish(doc(note('c'), undefined, [{ slug: X, definition: 'Other words.' }]));
    expect((await read(note('b'))).concepts).toEqual([expect.objectContaining({ slug: X, definition: [{ text: 'Other words.' }], home: expect.objectContaining({ topic: note('c') }) })]);
    // Her card stays with its old home, held back, so the peek offers Save again; saved, it follows the new home.
    expect((await state(note('b'))).concepts?.[0]).toMatchObject({ slug: X, carded: false, missed: 2 });
    expect((await saveCard()).json).toEqual({ cardId, created: false });
    expect((await state(note('b'))).concepts?.[0]).toMatchObject({ slug: X, carded: true });
    expect((await recallToday()).cards.find((c: Json) => c.id === cardId)).toMatchObject({ topicSlug: note('c'), back: [{ text: 'Other words.' }], concept: X });
  });

  it('10. "Also in" and the backlinks: her book, her depth, one row per note or section, never the home (R1-20c)', async () => {
    const span = (text: string) => [{ text: 'See ' }, { text, concept: Z }, { text: '.' }];
    const second = (d: Json) => d.blocks.splice(d.blocks.findIndex((b: Json) => b.id === 'b-cycle'), 0, { type: 'heading', id: 'h-two', level: 1, text: '2 · Second' });
    const inMnemonic = (d: Json) => (d.blocks.find((b: Json) => b.id === 'b-mnemonic').expansion = span('the pg concept'));
    await publish(doc(note('h'), undefined, [{ slug: Z, definition: 'Zed words.' }]));
    // P links it in two sections; Q only in a block for pg doctors; O and O2 in the other subject's book.
    await publish(doc(note('p'), (d) => {
      second(d);
      d.blocks.find((b: Json) => b.id === 'b-definition').content = span('one');
      d.blocks.find((b: Json) => b.id === 'b-cycle').content = span('two');
    }));
    await publish(doc(note('q'), inMnemonic));
    await publish(doc(note('o'), (d) => {
      d.topic.book = obgBook;
      d.blocks.find((b: Json) => b.id === 'b-cycle').content = span('obg');
    }));
    await publish(doc(note('o2'), (d) => {
      d.topic.book = obgBook;
      inMnemonic(d);
    }));
    const places = async (q: string, tok = doctor) => {
      const r = await call('GET', `/v1/concepts/${Z}/places${q}`, undefined, tok);
      expect(r.status, JSON.stringify(r.json)).toBe(200);
      return ConceptPlaces.parse(r.json);
    };
    const backlinks = async (topic: string, tok = doctor) => {
      const r = await call('GET', `/v1/topics/${topic}/backlinks`, undefined, tok);
      expect(r.status, JSON.stringify(r.json)).toBe(200);
      return Backlinks.parse(r.json);
    };
    const S1 = '1 · What a fixture is';
    // Her book (general medicine), every depth (no segment chosen): P's two sections, and Q.
    const fromP = await places(`?from=${note('p')}`);
    expect(fromP.inThisNote).toEqual([{ section: S1, block: 'b-definition', part: null }, { section: '2 · Second', block: 'b-cycle', part: null }]);
    expect(fromP.otherNotes).toEqual([{ topic: note('q'), title: `Note ${note('q')}`, section: S1, block: 'b-mnemonic', part: null }]);
    expect(fromP.otherNotesTotal).toBe(1);
    const all = await places('');
    expect(all.inThisNote).toEqual([]);
    expect(all.otherNotes.map((p) => p.topic).sort()).toEqual([note('p'), note('q')].sort());
    expect((await places(`?from=${note('h')}`)).otherNotesTotal).toBe(2);
    const back = await backlinks(note('h'));
    expect(back.total).toBe(3);
    expect(back.places).toEqual(expect.arrayContaining([expect.objectContaining({ topic: note('p'), section: '2 · Second', block: 'b-cycle', line: 'See two.' })]));
    // The other doctor learns obstetrics as a resident: only O; O2's link is in a block for pg doctors.
    expect((await places('', other)).otherNotes.map((p) => p.topic)).toEqual([note('o')]);
    expect(await backlinks(note('h'), other)).toEqual({ places: [expect.objectContaining({ topic: note('o'), line: 'See obg.' })], total: 1 });
    expect((await backlinks(note('p'))).total).toBe(0);
    expect((await call('GET', `/v1/concepts/cnone-${run}/places`, undefined, doctor)).status).toBe(404);
    expect((await call('GET', `/v1/concepts/${Z}/places?from=Not%20a%20slug`, undefined, doctor)).status).toBe(400);
    expect((await call('GET', `/v1/concepts/${Z}/places`, undefined, '')).status).toBe(401);
  });

  it('11. the rows can be written again from the live documents, by an admin only (R1-20c, review M1)', async () => {
    await sql`update content.concept_links set line = 'stale' where topic_id = (select id from content.topics where slug = ${note('p')})`;
    const one = await call('POST', `${A}/concepts/rebuild`, { topic: note('p') });
    expect(one.status, JSON.stringify(one.json)).toBe(200);
    expect(one.json).toEqual({ notes: 1, homes: 0, links: 2, questions: 0, refused: [], failed: [] });
    expect((await sql`select line from content.concept_links l join content.topics t on t.id = l.topic_id where t.slug = ${note('p')} order by seq`).map((r) => r.line)).toEqual(['See one.', 'See two.']);
    const every = await call('POST', `${A}/concepts/rebuild`, {});
    expect(every.status).toBe(200);
    expect(every.json.notes).toBeGreaterThanOrEqual(6);
    expect(every.json.refused).toEqual([]);
    expect(await sql`select count(*)::int as n from content.concept_homes where slug = ${Z}`).toEqual([{ n: 1 }]);
    expect((await call('POST', `${A}/concepts/rebuild`, { topic: note('a') })).status).toBe(404);
    expect((await call('POST', `${A}/concepts/rebuild`, {}, doctor)).status).toBe(403);
  });

  it('12. the rows are counted against the documents; a note that cannot be rewritten is reported, the rest go on (R1-20c review M1, M2)', async () => {
    const rows = async (topic?: string) => {
      const r = await call('GET', `${A}/concepts${topic ? `?topic=${topic}` : ''}`, undefined);
      expect(r.status, JSON.stringify(r.json)).toBe(200);
      return r.json;
    };
    expect(await rows(note('h'))).toEqual({ liveNotes: 1, teaching: 1, homes: 1, links: 1, questions: 0, behind: [] });
    expect((await rows(note('p'))).links).toBe(2);
    // H's row of Z is lost (as if a sign-off never wrote it): H is behind until it is written again.
    await sql`delete from content.concept_homes where slug = ${Z}`;
    expect((await rows()).behind).toEqual(expect.arrayContaining([{ topic: note('h'), declared: 1, homes: 0 }]));
    // Q's stored document cannot be read: the rebuild of every note reports it with its code and writes the others.
    const [q] = await sql`select v.id, v.document from content.topic_versions v join content.topics t on t.live_version_id = v.id where t.slug = ${note('q')}`;
    await sql`update content.topic_versions set document = jsonb_set(document, '{blocks}', '"broken"'), meta = null, outline = null, checks = null where id = ${q!.id}`;
    const every = await call('POST', `${A}/concepts/rebuild`, {});
    expect(every.status, JSON.stringify(every.json)).toBe(200);
    expect(every.json.failed).toEqual(expect.arrayContaining([{ topic: note('q'), code: 'CONTENT_CONCEPTS_REBUILD_FAILED' }]));
    expect(every.json.notes).toBeGreaterThanOrEqual(5);
    expect((await rows(note('h'))).behind).toEqual([]);
    await sql`update content.topic_versions set document = ${sql.json(q!.document)}, meta = null, outline = null, checks = null where id = ${q!.id}`;
    // A withdrawn note leaves "Also in" with its rows.
    expect((await call('POST', `${A}/topics/${note('q')}/withdraw`, { reason: 'Rewritten.' })).status).toBe(200);
    const fromP = await call('GET', `/v1/concepts/${Z}/places?from=${note('p')}`, undefined, doctor);
    expect([fromP.json.otherNotes, fromP.json.otherNotesTotal]).toEqual([[], 0]);
    expect((await call('GET', `${A}/concepts?topic=${note('q')}`, undefined)).status).toBe(404);
    expect((await call('GET', `${A}/concepts`, undefined, doctor)).status).toBe(403);
  });
});
