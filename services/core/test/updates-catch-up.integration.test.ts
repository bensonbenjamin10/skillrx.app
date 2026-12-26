import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, indiaToday } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { AI, type AiPort } from '../src/modules/ai';
import { type FoundItem, NEWS_FEEDS, ORIGINALS } from '../src/modules/updates';
import { UpdatesCatchUpService } from '../src/modules/updates/service/catch-up.service';
import { UpdatesDraftingService } from '../src/modules/updates/service/drafting.service';
import { UpdatesTouchUpService } from '../src/modules/updates/service/touch-up.service';
import { FINDS, type Finds } from '../src/modules/updates/repository/finds';
import { buildTestApp } from '../src/test-app';

// A specialty with few updates is filled from the best of the past year (ADR-0048). Real Postgres (CLAUDE.md §5).
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

const now = new Date();
const today = indiaToday(now);
const later = (days: number) => new Date(now.getTime() + days * 86_400_000);
const paper = (n: number, daysAgo = 100): FoundItem => ({ sourceName: 'JAMA', url: `https://example.org/${n}`, textUrl: null, title: `Paper ${n}`, snippet: 'About it', publishedOn: addDays(today, -daysAgo), india: false });
let papers: FoundItem[] = [];
let picks: number[] = [];
let down = ['WHO'];
const asked: string[] = [];
const ai: AiPort = {
  embed: async () => ({ ok: false, code: 'AI_NOT_CONFIGURED' }),
  generate: async (r) => {
    if (r.purpose !== 'updates.choose') return { ok: false, code: 'AI_UNAVAILABLE' };
    asked.push(r.prompt);
    return { ok: true, text: JSON.stringify({ chosen: picks.map((number) => ({ number, why: 'Changes care' })) }), model: 'fake', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } };
  },
};
let sql: postgres.Sql;
let app: NestFastifyApplication;
const began: string[] = [];
/** What becomes of each document: written unless named here. */
let fate: Record<string, 'left' | 'silent'> = {};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  app = await buildTestApp({ DATABASE_URL: url, UPDATES_ENGINE_ENABLED: true, UPDATES_SPECIALTIES: ['general-surgery'], UPDATES_CATCH_UP: new Map([['general-surgery', 3], ['no-such-specialty', 3]]) }, [
    { token: AI, value: ai },
    { token: ORIGINALS, value: { read: async () => 'Words' } },
    { token: NEWS_FEEDS, value: { latest: async () => ({ items: [], silent: [] }), best: async () => ({ items: papers, silent: down }) } },
  ]);
  // The writing itself is the engine's, tested with it: here a document becomes a draft as it would.
  app.get(UpdatesDraftingService).tryWrite = async (hold, find) => {
    await hold();
    began.push(find.title);
    await sql`update updates.finds set state = ${fate[find.title] ? 'failed' : 'written'} where id = ${find.id}`;
    if (fate[find.title]) return fate[find.title]!;
    await sql`insert into updates.articles (slug, origin, find_id, draft, draft_hash, draft_claims, draft_reading, draft_at)
      values (${find.title.toLowerCase().replace(' ', '-')}, 'engine', ${find.id}, ${sql.json({ title: find.title, specialties: ['general-surgery'], source: { publishedOn: find.publishedOn } })}, 'h', '[]', 'done', now())`;
    return 'written';
  };
});
afterAll(async () => {
  await sql?.unsafe('delete from updates.articles; delete from updates.finds; delete from updates.catch_ups');
  await app?.close();
  await sql?.end();
});
beforeEach(async () => {
  await sql.unsafe('delete from updates.articles; delete from updates.finds; delete from updates.catch_ups');
  asked.length = 0;
  began.length = 0;
  fate = {};
  down = ['WHO'];
  papers = [1, 2, 3, 4, 5].map((n) => paper(n, 100 + n)); // offered newest first: 1, 2, 3, 4, 5
  picks = [1, 3, 5, 2];
});
const tick = (at = now) => app.get(UpdatesCatchUpService).tick(at);
const row = async () => (await sql`select state, written, note from updates.catch_ups`)[0];

it('writes the ones that are missing, best of the year first, and then no more', async () => {
  await tick();
  expect(began.sort()).toEqual(['Paper 1', 'Paper 3', 'Paper 5']); // three were asked for: the fourth pick is left
  expect(asked[0]).toContain('Choose at most 3.');
  expect(await row()).toEqual({ state: 'done', written: 3, note: 'It has its 3 updates. WHO did not answer.' });
  await tick(later(1));
  expect(asked).toHaveLength(1);
});

it('chooses again for those that could not be written, a few times, and goes on the next day', async () => {
  fate = { 'Paper 1': 'left', 'Paper 2': 'left', 'Paper 4': 'left' };
  picks = [1, 2, 3];
  await tick();
  expect(began).toHaveLength(5);
  expect(await row()).toMatchObject({ state: 'done', written: 2, note: 'It has 2 of 3: nothing else of the past year was worth an update. WHO did not answer.' });
  const calls = asked.length;
  await tick(); // once a day
  expect(asked).toHaveLength(calls);
  papers = [paper(6)];
  picks = [1];
  await tick(later(1));
  expect(await row()).toMatchObject({ state: 'done', written: 1, note: 'It has its 3 updates. WHO did not answer.' });
});

it('keeps its picks when it is cut off, and the next server writes them without choosing again', async () => {
  picks = [1, 2, 3];
  const drafting = app.get(UpdatesDraftingService);
  const was = drafting.tryWrite;
  let open = () => {};
  let reached = () => {};
  const gate = new Promise<void>((r) => (open = r));
  const waiting = new Promise<void>((r) => (reached = r));
  drafting.tryWrite = async (...a) => (reached(), await gate, was(...a));
  const old = tick();
  await waiting;
  drafting.tryWrite = was;
  await tick(new Date(now.getTime() + 4 * 60_000));
  expect(began).toEqual([]);
  await tick(new Date(now.getTime() + 6 * 60_000));
  expect(began.sort()).toEqual(['Paper 1', 'Paper 2', 'Paper 3']);
  open();
  await old; // the first one learns that it is no longer its run, and writes nothing
  expect(began).toHaveLength(3);
  expect(asked).toHaveLength(1);
  expect(await row()).toMatchObject({ state: 'done', written: 3 });
});

it('never picks what another specialty wrote or plans, nor one already read and turned down; one only passed over may be picked', async () => {
  const put = (specialty: string, n: number, state: string, text: string | null) =>
    sql`insert into updates.finds (specialty_id, source_name, url, title, snippet, published_on, state, text) values (${specialty}, 'JAMA', ${`https://example.org/${n}`}, ${`Paper ${n}`}, '', ${addDays(today, -100 - n)}, ${state}, ${text})`;
  await put('paediatrics', 1, 'planned', null);
  await put('paediatrics', 2, 'written', 'Words');
  await put('general-surgery', 3, 'skipped', 'Words');
  await put('general-surgery', 4, 'skipped', null);
  picks = [1, 2, 3];
  await tick();
  expect(began.sort()).toEqual(['Paper 4', 'Paper 5']);
});

it('waits and tries again when PubMed or the model is down, and loses no pick', async () => {
  down = ['PubMed'];
  await tick();
  expect(asked).toHaveLength(0);
  expect(await row()).toMatchObject({ state: 'running' });
  down = [];
  fate = { 'Paper 3': 'silent' };
  picks = [3, 1, 5];
  await tick(new Date(now.getTime() + 6 * 60_000));
  expect(await sql`select title from updates.finds where state = 'planned'`).not.toHaveLength(0);
  fate = {};
  await tick(new Date(now.getTime() + 12 * 60_000));
  expect(asked).toHaveLength(1);
  expect((await sql`select title from updates.finds where state = 'written' order by title`).map((r) => r.title)).toEqual(['Paper 1', 'Paper 3', 'Paper 5']);
});

it('gives up for the day after ten tries with a source down, and starts afresh the next', async () => {
  down = ['PubMed'];
  for (let i = 0; i < 12; i++) await tick(new Date(now.getTime() + i * 6 * 60_000));
  expect(await row()).toEqual({ state: 'failed', written: 0, note: 'PubMed did not answer, so nothing was chosen.' });
  await tick(later(1));
  expect((await sql`select state, pauses from updates.catch_ups`)[0]).toEqual({ state: 'running', pauses: 1 });
});

it('gives up a pick whose writing was cut off every time, and one the model never answered for keeps its tries', async () => {
  const finds = app.get<Finds>(FINDS);
  await finds.keep('general-surgery', papers.slice(0, 1), now);
  const [f] = await finds.pickable('general-surgery', [papers[0]!.url]);
  await finds.take(f!.id, 'planned', 'Best');
  await finds.begin(f!.id);
  await finds.unbegin(f!.id);
  expect((await sql`select state, tries from updates.finds`)[0]).toEqual({ state: 'planned', tries: 0 });
  for (let i = 0; i < 8; i++) await finds.begin(f!.id);
  expect(await finds.planned('general-surgery')).toEqual([]);
  expect((await sql`select state from updates.finds`)[0]).toEqual({ state: 'failed' });
});

it('a morning and a catch-up never take the same paper', async () => {
  const finds = app.get<Finds>(FINDS);
  await finds.keep('general-surgery', papers.slice(0, 2), now);
  const [a, b] = await finds.pickable('general-surgery', papers.map((p) => p.url));
  expect(await finds.take(a!.id, 'planned', 'Best')).toBe(true);
  expect(await finds.take(a!.id, 'chosen', 'New')).toBe(false);
  expect(await finds.take(b!.id, 'chosen', 'New')).toBe(true);
  expect(await finds.take(b!.id, 'planned', 'Best')).toBe(false);
  await finds.pass([a!.id], 'Not chosen that day');
  expect((await finds.planned('general-surgery')).map((f) => f.id)).toEqual([a!.id]);
  expect([...(await finds.caughtUp([a!.id, b!.id]))]).toEqual([a!.id]);
});

it('puts right the doubted lines of drafts that wait, once each, and never one a doctor has touched', async () => {
  papers = [];
  const touching = app.get(UpdatesTouchUpService);
  const was = touching.touchUp;
  const look = [{ id: 'line-1', text: 'Stop', state: 'look', why: 'Firmer than the original' }];
  const draft = async (slug: string, by: string | null, claims: object[] = look) => {
    const [f] = await sql`insert into updates.finds (specialty_id, source_name, url, title, snippet, published_on, state, text) values ('general-surgery', 'JAMA', ${`https://example.org/${slug}`}, ${slug}, '', ${today}, 'written', 'Words') returning id`;
    const [a] = await sql`insert into updates.articles (slug, origin, find_id, draft, draft_hash, draft_claims, draft_reading, draft_at)
      values (${slug}, 'engine', ${f!.id}, ${sql.json({ slug, title: slug, specialties: ['general-surgery'] })}, ${slug}, ${sql.json(claims as never)}, 'done', now()) returning id`;
    await sql`insert into updates.events (article_id, what, actor_id, detail, trace_id, at) values (${a!.id}, 'drafted', ${by}, ${sql.json({ hash: slug, origin: 'engine' })}, 'test', now())`;
  };
  await draft('mended', null);
  await draft('stubborn', null);
  await draft('clean', null, []);
  await draft('sent-back', null);
  await sql`update updates.articles set sent_back_for = 'Say who it is not for' where slug = 'sent-back'`;
  await draft('reworded', '00000000-0000-4000-8000-000000000001');
  await draft('discarded-meanwhile', null);
  const seen: string[] = [];
  let up = false;
  touching.touchUp = async (r) => {
    const slug = r.document.slug;
    seen.push(slug);
    if (slug === 'discarded-meanwhile') await sql`update updates.articles set draft = null, draft_hash = null, draft_claims = null, draft_reading = null where slug = ${slug}`;
    return slug === 'mended' && up ? { document: { ...r.document, title: 'Consider stopping' }, claims: [], tried: true } : { ...r, tried: up, down: !up };
  };
  try {
    // The model is down, for longer than a draft has tries: nothing is marked or used up, and the rest wait.
    for (let i = 0; i < 4; i += 1) await tick();
    expect(new Set(seen.splice(0))).toEqual(new Set(['mended', 'stubborn']));
    up = true;
    await tick();
    await tick();
    expect(seen).toEqual(['mended', 'stubborn', 'discarded-meanwhile']);
    const rows = await sql`select slug, draft->>'title' as title, draft_claims as claims from updates.articles order by slug`;
    expect(rows.find((r) => r.slug === 'mended')).toMatchObject({ title: 'Consider stopping', claims: [] });
    expect(rows.find((r) => r.slug === 'stubborn')).toMatchObject({ title: 'stubborn', claims: look });
    expect(rows.find((r) => r.slug === 'discarded-meanwhile')).toMatchObject({ title: null });
  } finally {
    touching.touchUp = was;
  }
});
