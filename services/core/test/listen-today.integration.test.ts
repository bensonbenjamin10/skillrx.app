import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LearningService } from '../src/modules/learning/service/learning.service';
import { ListeningTodayService } from '../src/modules/learning/service/listening-today.service';
import { ShelfService } from '../src/modules/learning/service/shelf.service';
import { A, app, call, doc, type Json, listenSuite, manifest, publish, run, settle, signIn, slug, url } from './listen-harness';

const sql = postgres(url, { max: 1, onnotice: () => undefined });
listenSuite({ sql, migrate: () => runMigrations(url) });
afterAll(async () => {
  await sql.end();
});

/**
 * Today's "Resume listening from <section>" (R1-25 P7; server plan §6, v2 L7), the server's narrative: a doctor
 * listens part way through a note → Today offers to resume it from that section → she reads another note later (Today
 * has no reading line; the listening line stays) and the Library's shelf now dates and places both by what she did last
 * (PR 195 review L5) → she listens part way through the second note → Today offers the latest, unless today's topic
 * has a place → she finishes the first by listening → its line goes → the second is withdrawn → nothing is offered → a
 * republish that removes her section falls back to the note's start → a week later the line is gone. No test reads an
 * exact wall-clock time.
 */

const B = `${slug}-b`;
const C = `${slug}-c`;
const phone = `+91969${run.slice(1)}`;
let token = '';
let id = '';
const iso = (ms = 0) => new Date(Date.now() + ms).toISOString();
const later = (ms: number) => new Date(Date.now() + ms);
const today = async () => (await call('GET', '/v1/today', undefined, token)).json.today as Json;
const listenAt = (s: string, sectionId: string, sentenceId: string, ms: number, finished?: boolean) =>
  app.get(LearningService).saveListenPlace(id, s, { sectionId, sentenceId, voice: 'standard', at: iso(ms), sentAt: iso(ms), ...(finished ? { finished } : {}) }, later(ms));
/** The reach clock (domain/reach.ts) a minute on, as if she had listened that long. */
const minuteOn = (s: string) => sql`update learning.positions set furthest_at = furthest_at - interval '61 seconds' where doctor_id = ${id} and topic_slug = ${s}`;
type Section = { id: string; title: string; sentences: Array<{ id: string; block: string }> };
const sectionsOf = async (s: string): Promise<Section[]> => (await manifest(token, s)).m!.sections.map((x) => ({ id: x.id, title: x.title, sentences: x.sentences.map((y) => ({ id: y.id, block: y.block })) }));

beforeAll(async () => {
  for (const [s, title, order] of [
    [slug, `Listened first, run ${run}`, 1],
    [B, `Read, then listened, run ${run}`, 2],
    [C, `Republished, run ${run}`, 3],
  ] as const) {
    const r = await publish(
      doc(s, (d) => {
        d.topic.title = title;
        d.topic.order = order;
      }),
    );
    expect(r.status, JSON.stringify(r.json)).toBe(200);
  }
  await settle();
  token = await signIn(phone);
  id = (await call('GET', '/v1/me', undefined, token)).json.id as string;
  // A surgery resident: Today's topic is never one of these general-medicine notes, so the line is the L7 fallback.
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'general-surgery' }, token);
  const done = await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, token);
  expect(done.status, JSON.stringify(done.json)).toBe(200);
}, 120_000);

describe('Today offers "Resume listening from <section>" for the note she stopped listening to', () => {
  let a: Section[] = [];
  let b: Section[] = [];

  it('before any listening, Today offers nothing', async () => {
    const t = await today();
    expect(t).not.toBeNull();
    expect(t.listening).toBeNull();
  });

  it('she stops part way through a note: Today names the note, the section and the sentence', async () => {
    a = await sectionsOf(slug);
    const s = a[1]!;
    const mid = s.sentences[Math.floor(s.sentences.length / 2)]!;
    const r = await call('PUT', `/v1/learning/topics/${slug}/listen-place`, { sectionId: s.id, sentenceId: mid.id, voice: 'standard', at: iso(), sentAt: iso() }, token);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    const t = await today();
    expect(t.listening).toMatchObject({ slug, title: `Listened first, run ${run}`, sectionId: s.id, sectionTitle: s.title, sentenceId: mid.id, voice: 'standard', today: false });
    // The note's own top says the same.
    expect((await call('GET', `/v1/learning/topics/${slug}/state`, undefined, token)).json.listening).toMatchObject({ sectionId: s.id, sentenceId: mid.id });
  });

  it('the Library’s shelf places a note only listened to where listening is, and dates it by the listen (review L5)', async () => {
    const [n] = await app.get(ShelfService).shelf(id, { slugs: [slug] });
    expect(n!.readFraction).toBeGreaterThan(0);
    expect(n!.placedAt!.getTime()).toBeGreaterThan(Date.now() - 60_000);
    // The reading place a listen save opened is dated the epoch: a reading save made offline before the listen and
    // synced after it still wins (review L5).
    const [pos] = await sql`select at from learning.positions where doctor_id = ${id} and topic_slug = ${slug}`;
    expect((pos!.at as Date).getTime()).toBe(0);
    const offline = await call('PUT', `/v1/learning/topics/${slug}/position`, { blockId: 'b-definition', at: iso(-30_000), sentAt: iso() }, token);
    expect(offline.status, JSON.stringify(offline.json)).toBe(200);
    expect(offline.json.position.blockId).toBe('b-definition');
    // Still placed by the later listen.
    const [again] = await app.get(ShelfService).shelf(id, { slugs: [slug] });
    expect(again!.placedAt!.getTime()).toBe(n!.placedAt!.getTime());
  });

  it('she reads another note later: Today keeps the listening line (it has no reading line); the shelf puts the read note first', async () => {
    const r = await call('PUT', `/v1/learning/topics/${B}/position`, { blockId: 'b-cycle', at: iso(60_000), sentAt: iso(60_000) }, token);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect((await today()).listening).toMatchObject({ slug, today: false });
    const shelf = await app.get(ShelfService).shelf(id, { slugs: [slug, B] });
    const at = (s: string) => shelf.find((n) => n.slug === s)!.placedAt!.getTime();
    expect(at(B)).toBeGreaterThan(at(slug));
  });

  it('she listens part way through the read note later still: Today offers the latest listen, unless today’s topic has a place', async () => {
    b = await sectionsOf(B);
    const s = b[1]!;
    await listenAt(B, s.id, s.sentences[0]!.id, 120_000);
    expect((await today()).listening).toMatchObject({ slug: B, title: `Read, then listened, run ${run}`, sectionId: s.id, sentenceId: s.sentences[0]!.id, today: false });
    // Were the first note today's topic, its place would win whatever its age (v2 L7).
    expect(await app.get(ListeningTodayService).forToday(id, slug, later(120_000))).toMatchObject({ slug, today: true });
    // The shelf: last listened, so first.
    const shelf = await app.get(ShelfService).shelf(id, { slugs: [slug, B] });
    expect(shelf.find((n) => n.slug === B)!.placedAt!.getTime()).toBeGreaterThan(shelf.find((n) => n.slug === slug)!.placedAt!.getTime());
  });

  it('she replays the read note’s opening by audio: the Library keeps how far she read, dated by the replay (PR 199 review M1)', async () => {
    const before = (await app.get(ShelfService).shelf(id, { slugs: [B] }))[0]!;
    expect(before.readFraction).toBeGreaterThan(0);
    // The top of the note: its first section (this note opens with a heading, so it has no '' opening section).
    await listenAt(B, b[0]!.id, b[0]!.sentences[0]!.id, 150_000);
    const after = (await app.get(ShelfService).shelf(id, { slugs: [B] }))[0]!;
    expect(after.readFraction).toBe(before.readFraction);
    expect(after.placedAt!.getTime()).toBeGreaterThan(before.placedAt!.getTime());
  });

  it('she finishes the first note by listening: its line goes, even as today’s topic', async () => {
    const last = a.at(-1)!.sentences.at(-1)!;
    let ms = 180_000;
    for (const s of a.slice(1)) {
      for (const x of [s.sentences[0], s.sentences.at(-1)]) {
        if (!x) continue;
        await minuteOn(slug);
        ms += 61_000;
        await listenAt(slug, s.id, x.id, ms, x.id === last.id);
      }
    }
    const [row] = await sql`select finished_at from learning.listen_places where doctor_id = ${id} and topic_slug = ${slug}`;
    expect(row!.finished_at).not.toBeNull();
    const line = await app.get(ListeningTodayService).forToday(id, slug, later(ms));
    expect(line).toMatchObject({ slug: B, today: false });
  });

  it('a withdrawn note is not offered: nothing is left to resume', async () => {
    expect((await call('POST', `${A}/topics/${B}/withdraw`, { reason: 'Withdrawn for the test.' })).status).toBe(200);
    expect((await today()).listening).toBeNull();
  });

  it('a republish that removed her section falls back to the note’s start; the note’s top says the same', async () => {
    const c = await sectionsOf(C);
    const s = c.find((x) => x.id === 'h-writing')!;
    const heading = s.sentences.find((x) => x.block === 'h-writing')!;
    await listenAt(C, s.id, heading.id, 600_000);
    expect((await today()).listening).toMatchObject({ slug: C, sectionId: 'h-writing', sentenceId: heading.id });
    // The second heading (and what it says) leaves the note.
    const edited = doc(C, (d) => {
      d.topic.title = `Republished, run ${run}`;
      d.topic.order = 3;
      d.blocks = d.blocks.filter((x: Json) => x.id !== 'h-writing');
    });
    const imported = await call('POST', `${A}/import`, edited);
    const draft = imported.status === 200 || imported.status === 201 ? imported : await call('PUT', `${A}/topics/${C}/draft`, edited);
    expect(draft.status, JSON.stringify(draft.json)).toBe(200);
    const r = await call('POST', `${A}/topics/${C}/publish`, { contentHash: draft.json.draft.contentHash, note: 'Checked.', acceptRemovedBlockIds: ['h-writing'] });
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    await settle();
    const start = (await sectionsOf(C)).find((x) => x.sentences.length)!;
    const line = (await today()).listening;
    expect(line).toMatchObject({ slug: C, sectionId: start.id, sectionTitle: start.title, sentenceId: start.sentences[0]!.id, today: false });
    expect((await call('GET', `/v1/learning/topics/${C}/state`, undefined, token)).json.listening).toMatchObject({ sectionId: start.id, sentenceId: start.sentences[0]!.id });
  });

  it('a week on, a place in a note that is not today’s topic is no longer offered', async () => {
    await sql`update learning.listen_places set at = at - interval '8 days' where doctor_id = ${id} and topic_slug = ${C}`;
    expect((await today()).listening).toBeNull();
    // As today's topic it still is.
    expect(await app.get(ListeningTodayService).forToday(id, C)).toMatchObject({ slug: C, today: true });
  });
});

describe('the line through GET /v1/today when the note is the topic Today offers (PR 199 review L3)', () => {
  const D = `${slug}-d`;
  let other = '';
  let otherId = '';

  beforeAll(async () => {
    const r = await publish(
      doc(D, (d) => {
        d.topic.title = `Republished keeping the words, run ${run}`;
        d.topic.order = 4;
      }),
    );
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    await settle();
    other = await signIn(`+91968${run.slice(1)}`);
    otherId = (await call('GET', '/v1/me', undefined, other)).json.id as string;
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine' }, other);
    const done = await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, other);
    expect(done.status, JSON.stringify(done.json)).toBe(200);
  }, 120_000);

  const offered = (t: Json) => (t.session?.topic.slug ?? t.next?.slug) as string;
  const listenTo = async (s: string) => {
    const sections = (await manifest(other, s)).m!.sections.filter((x) => x.sentences.length);
    const sec = sections[sections.length > 1 ? 1 : 0]!;
    const r = await call('PUT', `/v1/learning/topics/${s}/listen-place`, { sectionId: sec.id, sentenceId: sec.sentences[0]!.id, voice: 'standard', at: iso(), sentAt: iso() }, other);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    return sec;
  };

  it('she listens part way through the topic Today offers: GET /v1/today names it with today: true', async () => {
    const t = (await call('GET', '/v1/today', undefined, other)).json.today as Json;
    const x = offered(t);
    expect(x).toBeTruthy();
    const sec = await listenTo(x);
    expect((await call('GET', '/v1/today', undefined, other)).json.today.listening).toMatchObject({ slug: x, sectionId: sec.id, today: true });
  });

  it('she finishes it: Today’s next topic (session or next) is the one named with today: true once she listens to it', async () => {
    const x = offered((await call('GET', '/v1/today', undefined, other)).json.today as Json);
    const [row] = await sql`select tv.document->'blocks' as blocks from content.topics t join content.topic_versions tv on tv.id = t.live_version_id where t.slug = ${x}`;
    const last = (row!.blocks as Json[]).at(-1)!.id as string;
    expect((await call('PUT', `/v1/learning/topics/${x}/position`, { blockId: last, at: iso(1_000), sentAt: iso(1_000) }, other)).status).toBe(200);
    expect((await call('POST', `/v1/learning/topics/${x}/complete`, {}, other)).status).toBe(200);
    const t = (await call('GET', '/v1/today', undefined, other)).json.today as Json;
    const y = offered(t);
    expect(y).toBeTruthy();
    expect(y).not.toBe(x);
    // The finished note's place is no longer offered (finished after it was saved).
    expect(t.listening?.slug ?? null).not.toBe(x);
    await listenTo(y);
    expect((await call('GET', '/v1/today', undefined, other)).json.today.listening).toMatchObject({ slug: y, today: true });
  });

  it('a republish that removes her section’s heading but keeps her sentence: the same sentence, in the section it now sits in', async () => {
    const sections = (await manifest(other, D)).m!.sections;
    const s = sections.find((x) => x.id === 'h-writing')!;
    const kept = s.sentences.find((x) => x.block !== 'h-writing')!;
    const r = await call('PUT', `/v1/learning/topics/${D}/listen-place`, { sectionId: s.id, sentenceId: kept.id, voice: 'standard', at: iso(5_000), sentAt: iso(5_000) }, other);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    const edited = doc(D, (d) => {
      d.topic.title = `Republished keeping the words, run ${run}`;
      d.topic.order = 4;
      d.blocks = d.blocks.filter((x: Json) => x.id !== 'h-writing');
    });
    const imported = await call('POST', `${A}/import`, edited);
    const draft = imported.status === 200 || imported.status === 201 ? imported : await call('PUT', `${A}/topics/${D}/draft`, edited);
    expect(draft.status, JSON.stringify(draft.json)).toBe(200);
    const p = await call('POST', `${A}/topics/${D}/publish`, { contentHash: draft.json.draft.contentHash, note: 'Checked.', acceptRemovedBlockIds: ['h-writing'] });
    expect(p.status, JSON.stringify(p.json)).toBe(200);
    await settle();
    const now = (await manifest(other, D)).m!.sections.find((x) => x.sentences.some((y) => y.id === kept.id))!;
    expect(now.id).not.toBe('h-writing');
    const line = await app.get(ListeningTodayService).forToday(otherId, null, later(10_000));
    expect(line).toMatchObject({ slug: D, sectionId: now.id, sectionTitle: now.title, sentenceId: kept.id });
  });
});
