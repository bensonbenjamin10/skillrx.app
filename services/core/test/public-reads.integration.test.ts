import { randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ORIGINALS, UpdatesReviewService } from '../src/modules/updates';
import { PUBLIC_NOTES_HOLD_MS, PublicNotesService } from '../src/modules/path/service/public-notes.service';
import { PUBLIC_UPDATES_HOLD_MS, UpdatesPublicReadingService } from '../src/modules/updates/service/public-reading.service';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';
import { ORIGINAL, ORIGINAL_URL, updateDoc } from './fixtures/update';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const run = String(Date.now()).slice(-8);
const book = `public-book-${run}`;
const CAP = 'community-acquired-pneumonia';
const slug = (s: string) => `${s}-${run}`;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, bearer = '') => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: bearer ? { authorization: `Bearer ${bearer}` } : {} });
  return { status: res.statusCode, json: res.json() as Json, cache: res.headers['cache-control'] };
};
const draft = async (d: object): Promise<Json> => {
  const res = await call('POST', '/v1/admin/updates', d, admin);
  expect(res.status, JSON.stringify(res.json)).toBe(200);
  await app.get(UpdatesReviewService).idle();
  return res.json;
};
const publish = async (d: Json, correction: string | null = null) => {
  // Its second reading was not made here (no model), so the doctor ticks every line left to look at.
  const seen = ((await call('GET', `/v1/admin/updates/${d.id}`, undefined, admin)).json.review.claims as Json[]).filter((c) => c.state === 'look').map((c) => c.id as string);
  const res = await call('POST', `/v1/admin/updates/${d.id}/publish`, { hash: d.review.hash, seen, correction }, admin);
  expect(res.status, JSON.stringify(res.json)).toBe(200);
};
/** Each look is a hold later than the one before, so it sees what the database says now. */
let looks = 0;
const later = () => Date.now() + ++looks * (PUBLIC_UPDATES_HOLD_MS + 1_000);
const updates = () => app.get(UpdatesPublicReadingService);
const listed = async () => (await updates().list(later())).updates.filter((u) => u.slug.endsWith(run));

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug = ${CAP}`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+9192${run}`] }, [{ token: ORIGINALS, value: { read: async (u: string) => (u === ORIGINAL_URL ? ORIGINAL : null) } }]);
  await call('POST', '/v1/auth/start', { phone: `+9192${run}` });
  admin = (await call('POST', '/v1/auth/verify', { phone: `+9192${run}`, code: '000000', termsVersion: TERMS_VERSION })).json.accessToken as string;
  await call('PATCH', '/v1/me', { displayName: 'Meera Nair' }, admin);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('daily updates on the public website: no sign-in', () => {
  let d: Json;
  it('a draft is nowhere', async () => {
    d = await draft(updateDoc(slug('fluids'), { notes: [{ slug: CAP, line: 'The first hour in the ward.' }] }));
    expect(await listed()).toEqual([]);
    expect((await call('GET', `/v1/public/updates/${slug('fluids')}`)).status).toBe(404);
  });

  it('signed off, anyone reads it: the words, the original, and no doctor in it', async () => {
    await publish(d);
    const asked = await call('POST', `/v1/updates/${slug('fluids')}/questions`, { id: randomUUID(), words: 'Does this hold in dengue?' }, admin);
    expect(asked.status, JSON.stringify(asked.json)).toBe(200);
    const list = await call('GET', '/v1/public/updates');
    expect(list.cache).toBe('public, max-age=300');
    expect(await listed()).toMatchObject([{ slug: slug('fluids'), kind: 'guideline', media: 'animation', minutes: 1, subjects: [{ id: 'general-medicine', name: 'Medicine' }], source: { name: 'WHO', publishedOn: '2026-12-11' } }]);
    const one = await call('GET', `/v1/public/updates/${slug('fluids')}`);
    expect(one.cache).toBe('public, max-age=300');
    expect(one.json).toMatchObject({ change: d.review.article.change, source: { url: 'https://example.org/fluids' }, corrected: false, film: null, checkedAt: expect.any(String), notes: [] });
    expect(one.json.blocks).toHaveLength(4);
    for (const k of ['claims', 'checkedBy', 'questions', 'saved', 'correctedSinceRead', 'next']) expect(one.json).not.toHaveProperty(k);
    expect(JSON.stringify([await listed(), one.json])).not.toMatch(/Meera|dengue/);
  });

  it('corrected, it shows the words that changed and not the doctor\'s own line', async () => {
    const summary = 'A new guideline asks for small, repeated amounts of fluid in adults, not in children.';
    await publish(await draft(updateDoc(slug('fluids'), { summary })), 'Dr Rao saw that children were left out.');
    const one = await updates().one(slug('fluids'), later());
    expect(one).toMatchObject({ version: 2, corrected: true, corrections: [{ changes: [{ where: 'Summary on the card', now: summary }] }] });
    expect(JSON.stringify(one)).not.toContain('Rao');
  });

  it('the newest is first, whatever its subject', async () => {
    await publish(await draft(updateDoc(slug('cord'), { specialties: ['radiation-oncology', 'general-surgery'] })));
    const rows = await listed();
    expect(rows.map((u) => u.slug)).toEqual([slug('cord'), slug('fluids')]);
    expect(rows[0]!.subjects.map((s: Json) => s.name)).toEqual(['Radiation Oncology', 'Surgery']);
  });

  it('withdrawn, it is gone', async () => {
    expect((await call('POST', `/v1/admin/updates/${d.id}/withdraw`, { reason: 'The source was withdrawn' }, admin)).status).toBe(200);
    expect((await listed()).map((u) => u.slug)).toEqual([slug('cord')]);
    await expect(updates().one(slug('fluids'), later())).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect((await call('GET', '/v1/public/updates/no-such-update')).cache).not.toBe('public, max-age=300');
  });
});

describe('the list of notes on the public website: no sign-in', () => {
  const later = (n: number) => app.get(PublicNotesService).list(Date.now() + n * (PUBLIC_NOTES_HOLD_MS + 1_000));
  const mine = (l: Awaited<ReturnType<typeof later>>) => l.subjects.flatMap((s) => s.parts.flatMap((p) => p.notes.filter((n) => n.slug === CAP).map((n) => ({ subject: s.name, part: p.title, ...n }))));

  it('a note is in it once it is signed off, under its part, and not before', async () => {
    await call('PUT', `/v1/admin/content/books/${book}`, { title: 'Secret fixture book', edition: '1e', shortLabel: 'SF1', specialtyId: 'general-medicine' }, admin);
    const doc = withoutPictures(pack(CAP));
    doc.topic.book = book;
    doc.drafting.draftedAt = new Date().toISOString();
    await call('PUT', `/v1/admin/content/books/${book}/chapters/${doc.topic.chapter}`, { title: 'Pneumonia', pages: { from: 1, to: 5000 }, part: 'Infectious diseases' }, admin);
    const imported = await call('POST', '/v1/admin/content/import', doc, admin);
    expect(imported.status, JSON.stringify(imported.json)).toBe(200);
    expect(mine(await later(1))).toEqual([]);
    expect((await call('POST', `/v1/admin/content/topics/${CAP}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);
    expect(mine(await later(2))).toEqual([{ subject: 'Medicine', part: 'Infectious diseases', slug: CAP, title: 'Community-acquired pneumonia', minutes: 14, names: expect.any(Array) }]);
    expect((await call('POST', `/v1/admin/content/topics/${CAP}/withdraw`, { reason: 'Not right' }, admin)).status).toBe(200);
    expect(mine(await later(3))).toEqual([]);
  });

  it('the route answers it, may be cached, and names no book', async () => {
    const r = await call('GET', '/v1/public/notes');
    expect(r.status).toBe(200);
    expect(r.cache).toBe('public, max-age=300');
    expect(r.json.subjects.length).toBeGreaterThan(0);
    expect(JSON.stringify(r.json)).not.toMatch(/Secret fixture|SF1/);
  });
});
