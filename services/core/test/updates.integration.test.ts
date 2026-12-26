import { randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, indiaToday, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AI, type AiPort } from '../src/modules/ai';
import { type FoundItem, NEWS_FEEDS, ORIGINALS, UpdatesEngineService, UpdatesReviewService } from '../src/modules/updates';
import { SHIPPED, type ShippedUpdates } from '../src/modules/updates/repository/shipped';
import { buildTestApp } from '../src/test-app';
import { ORIGINAL, ORIGINAL_URL, updateDoc } from './fixtures/update';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const run = String(Date.now()).slice(-8);
const slug = (s: string) => `${s}-${run}`;
const A = '/v1/admin/updates';

const replies: Record<string, (prompt: string) => unknown> = {};
const asked: string[] = [];
const ai: AiPort = {
  embed: async () => ({ ok: false, code: 'AI_NOT_CONFIGURED' }),
  generate: async (r) => {
    asked.push(r.purpose);
    const say = replies[r.purpose]?.(r.prompt);
    return say === undefined ? { ok: false, code: 'AI_UNAVAILABLE' } : { ok: true, text: JSON.stringify(say), model: 'fake', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } };
  },
};
let news: FoundItem[] = [];
let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let asha = '';
let ravi = '';

const call = async (method: Method, path: string, body?: unknown, token = asha) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: '000000', termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const draft = async (d: object) => {
  const res = await call('POST', A, d, admin);
  expect(res.status, JSON.stringify(res.json)).toBe(200);
  await app.get(UpdatesReviewService).idle();
  return res.json;
};
const publish = (d: Json, seen: string[] = [], token = admin, correction: string | null = null) => call('POST', `${A}/${d.id}/publish`, { hash: d.review.hash, seen, correction }, token);
const FRESH = addDays(indiaToday(new Date()), -5); // the engine reads three weeks back
const feedSlugs = async (token = asha) => ((await call('GET', '/v1/updates', undefined, token)).json.updates as Json[]).map((u) => u.slug as string).filter((s) => s.endsWith(run) || s.endsWith(FRESH));

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  await sql`delete from updates.articles`;
  await sql`delete from updates.finds`;
  await sql`delete from updates.engine_days`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+9190${run}`], UPDATES_ENGINE_ENABLED: true, DEV_VOICE: true }, [
    { token: AI, value: ai },
    { token: ORIGINALS, value: { read: async (u: string) => (u === ORIGINAL_URL ? ORIGINAL : null) } },
    { token: NEWS_FEEDS, value: { latest: async () => ({ items: news, silent: ['ICMR'] }) } },
  ]);
  admin = await signIn(`+9190${run}`);
  asha = await signIn(`+9191${run}`);
  ravi = await signIn(`+9194${run}`);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});
beforeEach(() => {
  asked.length = 0;
  for (const k of Object.keys(replies)) delete replies[k];
  replies['updates.check'] = () => ({ doubts: [] });
});

describe('an update from draft to reader', () => {
  let d: Json;
  it('starts as a draft only an admin sees, its claims checked against the original', async () => {
    expect((await call('POST', A, updateDoc(slug('fluids')))).status).toBe(403);
    d = await draft(updateDoc(slug('fluids')));
    expect(d.review.claims.map((c: Json) => c.state)).toEqual(['supported', 'supported']);
    expect(d).toMatchObject({ origin: 'hand', live: null, draft: { state: 'ready', look: 0, unsourced: 0 } });
    expect(await feedSlugs()).toEqual([]);
    expect((await call('GET', `/v1/updates/${slug('fluids')}`)).status).toBe(404);
  });

  it('names the doctor who signs it off, so they need a name', async () => {
    expect((await publish(d)).json.error?.code).toBe('VALIDATION_FAILED');
    await call('PATCH', '/v1/me', { displayName: 'Meera Nair' }, admin);
    expect((await publish(d, [], asha)).status).toBe(403);
    const res = await publish(d);
    expect(res.status, JSON.stringify(res.json)).toBe(200);
    expect(res.json).toMatchObject({ draft: null, review: null, live: { version: 1 } });
    expect((await publish(d)).status).toBe(200); // the same tap again
  });

  it('is in the list and opens, free, with who checked it and no claims', async () => {
    const { json } = await call('GET', '/v1/updates');
    expect(json).toMatchObject({ subject: 'Medicine', updates: [{ slug: slug('fluids'), media: 'animation', saved: false, minutes: 1 }] });
    const a = (await call('GET', `/v1/updates/${slug('fluids')}`)).json;
    expect(a.checkedBy).toContain('Meera Nair');
    expect(a).toMatchObject({ version: 1, corrected: false, questions: [], next: null });
    expect(a.claims).toBeUndefined();
  });

  it('a correction waits as a draft while the old words stand, then says it was corrected', async () => {
    const again = await draft(updateDoc(slug('fluids'), { summary: 'A new guideline asks for small, repeated amounts of fluid in adults, not in children.' }));
    expect((await call('GET', `/v1/updates/${slug('fluids')}`)).json.summary).not.toContain('not in children');
    expect((await publish({ ...again, review: { hash: d.review.hash } })).status).toBe(409); // the words read were older
    expect((await publish(again, [], admin, 'It left out that children are not covered.')).status).toBe(200);
    expect((await call('GET', `/v1/updates/${slug('fluids')}`)).json).toMatchObject({ version: 2, corrected: true, corrections: [{ note: 'It left out that children are not covered.', changes: [{ where: 'Summary on the card', now: again.review.article.summary }] }], summary: expect.stringContaining('not in children') });
  });

  it('withdrawn, it is gone for everyone; signed off again, it is back', async () => {
    expect((await call('POST', `${A}/${d.id}/withdraw`, { reason: 'The source was withdrawn' }, admin)).status).toBe(200);
    expect(await feedSlugs()).toEqual([]);
    expect((await call('GET', `/v1/updates/${slug('fluids')}`)).status).toBe(404);
    expect((await publish(await draft(updateDoc(slug('fluids'))))).status).toBe(200);
    expect(await feedSlugs()).toEqual([slug('fluids')]);
    expect((await sql`select what from updates.events where article_id = ${d.id} order by at`).map((e) => e.what)).toEqual(['drafted', 'published', 'drafted', 'published', 'withdrawn', 'drafted', 'published']);
    // The withdrawal names the version it took away.
    const [gone] = await sql`select detail from updates.events where article_id = ${d.id} and what = 'withdrawn'`;
    expect(gone!.detail).toMatchObject({ reason: 'The source was withdrawn', hash: expect.stringMatching(/^[0-9a-f]{64}$/) });
  });
});

describe('what cannot be signed off', () => {
  it('a claim with no original, ever; one the checker was not sure of, until the doctor read it', async () => {
    const doc = updateDoc(slug('claims'));
    const bare = await draft({ ...doc, claims: [...doc.claims, { id: 'c3', text: 'Give it fast', quote: null, url: null, sourceName: 'WHO' }] });
    expect((await publish(bare, ['c3'])).json.error).toMatchObject({ code: 'VALIDATION_FAILED' });
    const unsure = await draft({ ...doc, claims: [...doc.claims, { id: 'c3', text: 'Aim for 65', quote: 'aim for a mean pressure of 65 mmHg', url: ORIGINAL_URL, sourceName: 'WHO' }] });
    expect(unsure.draft).toMatchObject({ look: 1, unsourced: 0 });
    expect((await publish(unsure)).json.error.message).toContain('Read 1 more in the original first');
    expect((await publish(unsure, ['c3'])).status).toBe(200);
  });

  it('the second reader’s doubt lands on the draft after the answer', async () => {
    replies['updates.check'] = () => ({ doubts: [{ line: 2, why: 'Only newborns are left out' }] });
    const d = await draft(updateDoc(slug('doubt')));
    expect(d.draft.look).toBe(0);
    const now = (await call('GET', `${A}/${d.id}`, undefined, admin)).json;
    expect(now.review.claims[1]).toMatchObject({ id: 'c2', state: 'look', why: 'Only newborns are left out' });
    expect((await publish(d)).status).toBe(400);
    expect((await call('POST', `${A}/${d.id}/discard`, { hash: 'a'.repeat(64) }, admin)).status).toBe(409); // another draft than the one read
    for (let i = 0; i < 2; i++) expect((await call('POST', `${A}/${d.id}/discard`, { hash: d.review.hash }, admin)).status).toBe(200);
    expect((await call('GET', `${A}/${d.id}`, undefined, admin)).status).toBe(404);
  });

  it('a draft whose second reading is still out; one that never got it goes out only when the doctor says they read it all', async () => {
    const sent = (await call('POST', A, updateDoc(slug('reading')), admin)).json;
    expect(sent.review.secondReading).toBe('running');
    await app.get(UpdatesReviewService).idle();
    await sql`update updates.articles set draft_reading = 'running' where id = ${sent.id}`;
    expect((await publish(sent)).json.error).toMatchObject({ code: 'CONFLICT', message: expect.stringContaining('under way') });
    delete replies['updates.check'];
    const d = await draft(updateDoc(slug('reading')));
    const now = (await call('GET', `${A}/${d.id}`, undefined, admin)).json;
    expect(now).toMatchObject({ draft: { look: 1, secondReading: 'missing' }, review: { claims: [{ id: 'second-reading', state: 'look' }, { id: 'c1' }, { id: 'c2' }] } });
    expect((await publish(d)).status).toBe(400);
    expect((await publish(d, ['second-reading'])).status).toBe(200);
    expect((await call('POST', `${A}/${d.id}/withdraw`, { reason: 'Only a test' }, admin)).status).toBe(200);
  });

  it('a specialty or a picture we do not have, or a malformed drawing', async () => {
    expect((await call('POST', A, updateDoc(slug('bad'), { specialties: ['astrology'] }), admin)).status).toBe(400);
    const picture = { type: 'picture', id: 'b9', asset: { sha256: 'a'.repeat(64), width: 10, height: 10 }, alt: 'A drip stand', caption: 'A drip stand', credit: 'SkillRx' } as const;
    expect((await call('POST', A, updateDoc(slug('bad'), { blocks: [...updateDoc('x-y').blocks, picture] }), admin)).status).toBe(400);
  });
});

describe('the updates that came with the build', () => {
  it('wait as drafts for a doctor, once: one that was discarded does not come back, and none is live', async () => {
    const review = app.get(UpdatesReviewService);
    const came = await Promise.all([review.loadShipped(), review.loadShipped()]);
    await review.idle();
    expect(came[0]! + came[1]!).toBeGreaterThanOrEqual(3);
    const who = ((await call('GET', A, undefined, admin)).json.updates as Json[]).find((u) => u.slug === 'who-sepsis-guideline-2026')!;
    expect(who).toMatchObject({ live: null, draft: { state: 'ready' } });
    expect((await call('GET', '/v1/updates/who-sepsis-guideline-2026')).status).toBe(404);
    const full = (await call('GET', `${A}/${who.id}`, undefined, admin)).json;
    expect([(await call('POST', `${A}/${who.id}/discard`, { hash: full.review.hash }, admin)).status, await review.loadShipped()]).toEqual([200, 0]);
    // A later build's own version takes the place of one still waiting as it came, and never of one a doctor touched.
    const shipped = app.get<ShippedUpdates>(SHIPPED);
    const mended = (await shipped.all()).map((x) => ({ ...x, title: `${x.title.slice(0, 90)}, now with more` }));
    const { all: was } = shipped;
    shipped.all = async () => mended;
    try {
      const teclistamab = ((await call('GET', A, undefined, admin)).json.updates as Json[]).find((u) => u.slug === 'fda-teclistamab-myeloma-2026')!;
      const before = (await call('GET', `${A}/${teclistamab.id}`, undefined, admin)).json;
      await call('POST', `${A}/${teclistamab.id}/send-back`, { hash: before.review.hash, reason: 'Say more on cost' }, admin);
      expect([await review.loadShipped(), await review.loadShipped()]).toEqual([1, 0]);
      await review.idle();
      const list = (await call('GET', A, undefined, admin)).json.updates as Json[];
      expect(list.find((u) => u.slug.startsWith('peitho-3'))).toMatchObject({ title: expect.stringContaining('now with more'), draft: { state: 'ready' } });
      expect(list.find((u) => u.id === teclistamab.id)).toMatchObject({ draft: { state: 'sentBack' } });
      // One signed off just as it came gets a later build's version as a correction: the live one stands until it is signed off too.
      const peitho = list.find((u) => u.slug.startsWith('peitho-3'))!;
      const signed = (await call('GET', `${A}/${peitho.id}`, undefined, admin)).json;
      const looks = signed.review.claims.filter((c: Json) => c.state === 'look').map((c: Json) => c.id as string);
      expect(await sql`update updates.articles set live = draft, live_hash = draft_hash, live_version = 1, published_at = now(), checked_at = now(), checked_by = 'Test', specialties = '{general-medicine}', draft = null, draft_hash = null, draft_claims = null, draft_reading = null, draft_at = null where id = ${peitho.id} returning id`).toHaveLength(1);
      expect(looks.length).toBeGreaterThan(0); // its originals cannot be opened in a test, so it is signed off by hand above
      expect(await review.loadShipped()).toBe(0);
      shipped.all = async () => mended.map((x) => ({ ...x, title: `${x.title}, twice` }));
      // Withdrawn while the build's originals are being opened: nothing is put on it.
      const originals = app.get<{ read: (u: string) => Promise<string | null> }>(ORIGINALS);
      const read = originals.read;
      originals.read = async (u) => (await sql`update updates.articles set withdrawn_at = now(), withdrawn_for = 'Wrong dose' where id = ${peitho.id}`, read(u));
      expect(await review.loadShipped()).toBe(0);
      originals.read = read;
      expect(await review.loadShipped()).toBe(0);
      await sql`update updates.articles set withdrawn_at = null, withdrawn_for = null where id = ${peitho.id}`;
      expect(await review.loadShipped()).toBe(1);
      await review.idle();
      const again = (await call('GET', `${A}/${peitho.id}`, undefined, admin)).json;
      expect(again).toMatchObject({ live: { version: 1 }, draft: { state: 'ready' } });
      expect([(await call('POST', `${A}/${peitho.id}/discard`, { hash: again.review.hash }, admin)).status, await review.loadShipped()]).toEqual([200, 0]); // discarded once, it does not come back
      shipped.all = async () => mended;
      // One an admin saved by hand is theirs, whatever the build carries.
      const third = mended.find((x) => x.slug.startsWith('peitho-3'))!;
      await draft({ ...third, title: 'As the doctor wants it said, in their own words' });
      expect(await review.loadShipped()).toBe(0);
    } finally {
      shipped.all = was;
    }
    // An update that is live, whoever wrote it, takes a correction written for that very version, once.
    const [fixed] = await sql<Array<{ id: string; slug: string; liveHash: string }>>`update updates.articles set live = draft, live_hash = draft_hash, live_version = 1, published_at = now(), checked_at = now(), checked_by = 'Test', specialties = '{general-medicine}', draft = null, draft_hash = null, draft_claims = null, draft_reading = null, draft_at = null where slug = 'peitho-3-reduced-dose-alteplase-2026' returning id, slug, live_hash as "liveHash"`;
    const [{ corrections }, c] = [shipped, { slug: fixed!.slug, corrects: fixed!.liveHash, why: 'Its summary said too much', summary: 'Shorter, and only what the original says of it.', blocks: [], scenes: [] }];
    Object.assign(shipped, { all: async () => [], corrections: async () => [{ ...c, corrects: 'a'.repeat(64) }, c] }); // the first is for another version
    try {
      expect([await review.loadShipped(), await review.loadShipped()]).toEqual([1, 0]);
      await review.idle();
      const waits = (await call('GET', `${A}/${fixed!.id}`, undefined, admin)).json;
      expect(waits).toMatchObject({ live: { version: 1 }, draft: { state: 'ready' }, review: { article: { summary: c.summary } } });
      // Sent back, it gives way to a build's better one, which once discarded does not come back.
      await call('POST', `${A}/${fixed!.id}/send-back`, { hash: waits.review.hash, reason: 'Say who it is for' }, admin);
      shipped.corrections = async () => [{ ...c, summary: 'Shorter still, and it says who it is for: adults.' }];
      expect([await review.loadShipped(), (await call('POST', `${A}/${fixed!.id}/discard`, { hash: (await call('GET', `${A}/${fixed!.id}`, undefined, admin)).json.review.hash }, admin)).status, await review.loadShipped()]).toEqual([1, 200, 0]);
    } finally {
      Object.assign(shipped, { all: was, corrections });
    }
    await sql`delete from updates.articles where slug in ('who-sepsis-guideline-2026', 'fda-teclistamab-myeloma-2026', 'peitho-3-reduced-dose-alteplase-2026')`;
  });
});

describe('a doctor’s own list', () => {
  it('holds their specialty, and what they saved whatever its age', async () => {
    expect((await publish(await draft(updateDoc(slug('surgery'), { specialties: ['general-surgery'] })))).status).toBe(200);
    expect(await feedSlugs()).not.toContain(slug('surgery'));
    // From a link it still opens, and what comes next is from their own list.
    const other = (await call('GET', `/v1/updates/${slug('surgery')}`)).json;
    expect(other.next.slug).toBe((await feedSlugs())[0]);

    expect((await call('PUT', `/v1/updates/${slug('fluids')}/saved`, { saved: true })).json).toEqual({ saved: true });
    await sql`update updates.articles set published_at = now() - interval '200 days' where slug = ${slug('fluids')}`;
    expect(await feedSlugs()).toContain(slug('fluids'));
    expect(await feedSlugs(ravi)).not.toContain(slug('fluids'));
    await call('PUT', `/v1/updates/${slug('fluids')}/saved`, { saved: false });
    expect(await feedSlugs()).not.toContain(slug('fluids'));
    await sql`update updates.articles set published_at = now() where slug = ${slug('fluids')}`;
    expect((await call('GET', `/v1/updates/${slug('fluids')}`)).json.next.slug).toBe(slug('claims'));
  });
});

describe('the content engine', () => {
  const found = (n: number, title: string): FoundItem => ({ sourceName: 'WHO', url: `https://example.org/doc-${n}`, textUrl: ORIGINAL_URL, title, snippet: 'About fluids', publishedOn: FRESH, india: false });
  const part = (p: object) => ({ type: 'para', text: null, items: null, columns: null, fresh: null, rows: null, idea: null, caption: null, steps: null, value: null, unit: null, bars: null, options: null, right: null, ...p });
  const written = (title: string) => ({
    worth: true, why: '', kind: 'guideline', india: false, title, summary: 'Small, repeated amounts of fluid in adults with suspected sepsis — looked at after each.', change: 'Give about 250 mL, then look at the patient again.', heroIdea: 'A drip',
    film: { alt: 'Film: fluid in small amounts', scenes: (['ocean', 'ember', 'dusk']).map((look, i) => ({ look, title: `Point ${['one', 'two', 'last'][i]}.`, line: 'Small amounts — slowly', say: 'Give fluid in small amounts and look at the patient after each one.', idea: 'A drip' })) },
    parts: [part({ text: 'This is for adults with suspected sepsis.' }), part({ type: 'heading', text: 'How much' }), part({ type: 'animation', idea: 'A drip', steps: [{ title: 'Give', line: 'About 250 mL.' }, { title: 'Look', line: 'At the patient.' }] })],
    claims: [{ text: '250 mL at a time', quote: 'volumes of fluid (e.g. 250 mL) are\nappropriate' }],
    notes: [{ slug: 'not-a-note', line: 'Nothing' }],
  });
  const s = (o: object) => ({ layer: 'bag', kind: 'rect', d: null, x: 60, y: 20, w: 40, h: 60, r: null, say: null, size: null, bold: null, fill: 'teal', stroke: null, width: null, ...o });
  const drawing = { alt: 'Drawing: a drip', ground: 'tealWash', hidden: [], shapes: [s({}), s({ layer: 'fluid' }), s({ layer: 'arm', y: 120 })], moves: [{ step: 2, layer: 'fluid', dx: 0, dy: 20, show: 1 }] };
  const start = async () => {
    const res = (await call('POST', '/v1/admin/update-engine/run', { specialtyId: 'general-medicine' }, admin)).json;
    await app.get(UpdatesEngineService).idle();
    return res;
  };
  const engineDrafts = async () => ((await call('GET', A, undefined, admin)).json.updates as Json[]).filter((u) => u.origin === 'engine' && u.draft);

  it('reads, chooses, writes with drawings, checks, and leaves a draft no learner sees', async () => {
    news = [found(1, 'Guideline on fluids'), found(2, 'A podcast')];
    replies['updates.choose'] = () => ({ chosen: [{ number: 1, why: 'Changes care' }] });
    replies['updates.write'] = () => written('Give fluid slowly in sepsis');
    replies['updates.draw'] = () => drawing;
    const f = (o: object) => ({ ...s({ fade: null, count: null, w: 200, h: 200 }), ...o });
    // The second scene cannot be drawn: it keeps its words over a plain picture of ours.
    replies['updates.film'] = (p) => (p.includes('Point two') ? undefined : { shapes: [f({}), f({ layer: 'level', fill: 'sky' }), f({ layer: 'port' })], motions: [{ layer: 'level', enter: 'up', after: 0.5, loop: 'float', every: 2, far: null, clip: null, then: null }] });
    replies['updates.check'] = (p) => ({ doubts: JSON.parse(p.split('Lines (JSON):\n')[1]!).filter((l: Json) => l.words.startsWith('Give about 250 mL, then')).map((l: Json) => ({ line: l.line, why: 'Firmer than the original' })) });
    replies['updates.touch'] = () => ({ changes: [{ at: 'change', words: 'Consider about 250 mL, then look at the patient again.' }] });
    expect((await start()).started).toBe(true);
    const list = (await call('GET', A, undefined, admin)).json;
    expect(list.engine.days[0]).toMatchObject({ specialtyId: 'general-medicine', state: 'done', found: 2, written: 1, note: 'Chose 1 of 2. ICMR did not answer.' });
    const [d] = await engineDrafts();
    expect(d).toMatchObject({ slug: `give-fluid-slowly-in-sepsis-${FRESH}`, draft: { look: 0, unsourced: 0 } });
    const full = (await call('GET', `${A}/${d!.id}`, undefined, admin)).json;
    expect(full.review.article.blocks.map((b: Json) => b.type)).toEqual(['para', 'heading', 'animation']);
    expect(full.review.article).toMatchObject({ summary: 'Small, repeated amounts of fluid in adults with suspected sepsis, looked at after each.', change: 'Consider about 250 mL, then look at the patient again.' });
    expect((await sql`select detail->>'tidied' as tidied from updates.events where article_id = ${d!.id}`)[0]!.tidied).toBe('true');
    expect(await feedSlugs()).not.toContain(d!.slug);
    expect(full.review.article.film.scenes.map((x: Json) => [x.title, x.layers[0].id])).toEqual([['Point one', 'bag'], ['Point two', 'card'], ['Point last', 'bag']]);
    // The film shows its sentences for a moment each; the doctor who checks it reads them in a list too.
    expect(full.review.unseen.map((x: Json) => x.where)).toEqual(expect.arrayContaining(['The sentence on scene 1 of the film', 'The sentence on scene 3 of the film']));
  });

  it('sent back with a reason, it is written again on the next run and nothing is offered twice', async () => {
    const [d] = await engineDrafts();
    const full = (await call('GET', `${A}/${d!.id}`, undefined, admin)).json;
    expect((await call('POST', `${A}/${d!.id}/send-back`, { hash: full.review.hash, reason: 'Say who it is not for' }, admin)).json.draft.state).toBe('sentBack');
    expect((await publish(full)).status).toBe(409);
    // The second reader doubts one line of the words, the writer mends it, and the finished draft is read again.
    const doubted = 'Give about 250 mL in adults. It never covers children.';
    replies['updates.check'] = (p) => ({ doubts: p.includes(doubted) ? [{ line: JSON.parse(p.split('Lines (JSON):\n')[1]!).find((l: Json) => l.words === doubted).line, why: 'The original does not say never' }] : [] });
    replies['updates.mend'] = (p) => (p.includes('The original does not say never') ? { ...written('Give fluid slowly, but not in children'), change: 'Give about 250 mL in adults. It does not cover children.' } : undefined);
    asked.length = 0;
    replies['updates.write'] = (p) => (p.includes('Say who it is not for') ? { ...written('Give fluid slowly, but not in children'), change: doubted } : undefined);
    replies['updates.draw'] = () => undefined; // drawings fail: ours stands on top, and the words still go
    await start();
    const again = (await call('GET', `${A}/${d!.id}`, undefined, admin)).json;
    expect(again).toMatchObject({ slug: d!.slug, draft: { state: 'ready' }, title: 'Give fluid slowly, but not in children' });
    expect(again.review.article.hero.alt).toBe('Drawing: a guideline page with a tick');
    expect(again.review.article.change).toBe('Give about 250 mL in adults. It does not cover children.');
    expect(asked.filter((a) => a === 'updates.check')).toHaveLength(2);
    expect(asked).not.toContain('updates.choose');
    expect((await publish(again)).status).toBe(200);
    expect(await feedSlugs()).toContain(d!.slug);
  });

  it('a day is one run for the clock, whoever ticks; and a model that is down is a failed day, not a crash', async () => {
    const engine = app.get(UpdatesEngineService);
    news = [found(3, 'Another guideline')];
    const tomorrow = new Date(`${addDays(indiaToday(new Date()), 1)}T06:00:00Z`); // India's: until 5:30 am there, UTC's is its today, run above
    await Promise.all([engine.tick(tomorrow), engine.tick(tomorrow)]);
    expect(asked.filter((p) => p === 'updates.choose')).toHaveLength(1);
    expect((await call('GET', A, undefined, admin)).json.engine.days[0]).toMatchObject({ state: 'failed', note: 'Rx’s model did not answer, so nothing was chosen.' });
    const early = new Date(tomorrow.getTime() + 86_400_000);
    early.setUTCHours(20, 0, 0, 0); // half past one at night in India, the day after
    await engine.tick(early);
    expect(asked.filter((p) => p === 'updates.choose')).toHaveLength(1);
  });

  it('one that failed is offered again, a few times at most; and a run whose day was taken over stops and writes nothing', async () => {
    await sql`delete from updates.finds`;
    await sql`delete from updates.engine_days`;
    news = [found(4, 'A guideline that will not be written')];
    replies['updates.choose'] = () => ({ chosen: [{ number: 1, why: 'Changes care' }] });
    for (let i = 0; i < 4; i++) await start();
    expect(asked.filter((p) => p === 'updates.choose')).toHaveLength(3);
    expect((await sql`select state, tries from updates.finds`)[0]).toMatchObject({ state: 'failed', tries: 3 });

    news = [found(5, 'A guideline found by two servers')];
    replies['updates.choose'] = () => ({ chosen: [{ number: 1, why: 'Changes care' }] });
    replies['updates.write'] = () => written('Give fluid slowly, says another run');
    const taken = randomUUID();
    const feeds = app.get<{ latest: () => Promise<{ items: FoundItem[]; silent: string[] }> }>(NEWS_FEEDS);
    const was = feeds.latest;
    feeds.latest = async () => (await sql`update updates.engine_days set run_id = ${taken}`, { items: news, silent: [] });
    try {
      asked.length = 0;
      await start();
    } finally {
      feeds.latest = was;
    }
    expect(asked).toEqual([]);
    expect((await sql`select state from updates.engine_days where run_id = ${taken}`)[0]).toMatchObject({ state: 'running' });
  });

  it('never writes over what a doctor did while it was writing', async () => {
    await sql`delete from updates.finds`;
    await sql`delete from updates.engine_days`;
    news = [found(6, 'A guideline a doctor wrote up first')];
    replies['updates.choose'] = () => ({ chosen: [{ number: 1, why: 'Changes care' }] });
    replies['updates.write'] = () => written('Give fluid slowly, twice written');
    const mine = `give-fluid-slowly-twice-written-${FRESH}`;
    replies['updates.draw'] = () => undefined;
    let theirs: Json | null = null;
    const originals = app.get<{ read: (u: string) => Promise<string | null> }>(ORIGINALS);
    const read = originals.read;
    originals.read = async (u) => {
      originals.read = read;
      theirs = (await call('POST', A, updateDoc(mine), admin)).json;
      return read(u);
    };
    await start();
    expect((await call('GET', `${A}/${theirs!.id}`, undefined, admin)).json).toMatchObject({ origin: 'hand', title: updateDoc(mine).title });
    expect((await sql`select state from updates.finds`)[0]).toMatchObject({ state: 'written' });
  });
});
