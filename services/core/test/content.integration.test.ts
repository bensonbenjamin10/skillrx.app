import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+9196${run}`;
const doctorPhone = `+9195${run}`;
const admin2Phone = `+9197${run}`;
const book = `sample-book-${run}`;
const slug = `sample-topic-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;

/** The sample document for this run's book and topic, with optional edits. */
const doc = (edit: (d: Json) => void = () => undefined, topicSlug = slug): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = topicSlug;
  d.topic.book = book;
  edit(d);
  return d;
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let admin2 = '';
let doctor = '';
let adminId = '';
let admin2Id = '';

const call = async (method: Method, path: string, body?: unknown, token = admin, on = app) => {
  const res = await on.getHttpAdapter().getInstance().inject({
    method,
    url: path,
    payload: body as object | undefined,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const auditCount = async () => Number((await sql`select count(*)::int as n from content.audit where target like ${'%' + run + '%'}`)[0]!.n);
const A = '/v1/admin/content';

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone, admin2Phone] });
  admin = await signIn(adminPhone);
  admin2 = await signIn(admin2Phone);
  doctor = await signIn(doctorPhone);
  adminId = (await call('PATCH', '/v1/me', { displayName: 'Fixture Admin' })).json.id;
  admin2Id = (await call('GET', '/v1/me', undefined, admin2)).json.id;
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('an admin builds a topic; a doctor reads only what a doctor signed off', () => {
  it('identity says who is an admin, from ADMIN_PHONES', async () => {
    expect((await call('GET', '/v1/me')).json.role).toBe('admin');
    expect((await call('GET', '/v1/me', undefined, doctor)).json.role).toBe('doctor');
  });

  it('every admin route needs a signed-in admin: none is 401, a doctor is 403', async () => {
    const adminRoutes = Object.values(routes.content).filter((r) => 'admin' in r && r.admin);
    expect(adminRoutes.length).toBe(15);
    for (const r of adminRoutes) {
      const path = r.path.replace(':slug', slug).replace(':number', '1');
      expect((await call(r.method, path, r.method === 'GET' || r.method === 'DELETE' ? undefined : {}, '')).status).toBe(401);
      const asDoctor = await call(r.method, path, r.method === 'GET' || r.method === 'DELETE' ? undefined : {}, doctor);
      expect([asDoctor.status, asDoctor.json.error.code]).toEqual([403, 'FORBIDDEN']);
    }
    // Listen's script (R1-25) is admin-only too: a doctor who calls it is refused (PR 186 review L6).
    const listen = routes.listen.script.path.replace(':slug', slug);
    expect((await call('GET', listen, undefined, '')).status).toBe(401);
    const listenAsDoctor = await call('GET', listen, undefined, doctor);
    expect([listenAsDoctor.status, listenAsDoctor.json.error.code]).toEqual([403, 'FORBIDDEN']);
    // Rx's AI probe (ai context) is admin-only too.
    expect((await call('GET', routes.ai.probe.path, undefined, '')).status).toBe(401);
    expect((await call('GET', routes.ai.probe.path, undefined, doctor)).status).toBe(403);
    expect(await auditCount()).toBe(0);
  });

  it('only an admin sets credentials; the public name is the display name, then the credentials', async () => {
    const path = `/v1/admin/doctors/${adminId}/credentials`;
    expect((await call('PUT', path, { credentials: 'MD' }, doctor)).status).toBe(403);
    expect((await call('PUT', '/v1/admin/doctors/00000000-0000-4000-8000-000000000000/credentials', { credentials: 'MD' })).status).toBe(404);
    expect((await call('PUT', '/v1/admin/doctors/not-a-uuid/credentials', { credentials: 'MD' })).status).toBe(404);
    expect((await call('PUT', path, { credentials: 'MD\nPhD' })).status).toBe(400);
    expect((await call('PUT', path, { credentials: 'MD' })).json).toEqual({ id: adminId, displayName: 'Fixture Admin', credentials: 'MD', publicName: 'Fixture Admin, MD' });
    expect((await call('GET', '/v1/me')).json.credentials).toBe('MD');
  });

  it('creates the book and chapter; the same PUT again changes nothing; an unknown specialty is refused', async () => {
    const bad = await call('PUT', `${A}/books/${book}`, { title: 'Sample Textbook', edition: '1e', shortLabel: 'SF1', specialtyId: 'astrology' });
    expect(bad.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'specialtyId' }] });
    expect((await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } })).status).toBe(404);
    const b = await call('PUT', `${A}/books/${book}`, { title: 'Sample Textbook of Fixtures', edition: '1e', shortLabel: 'SF1', specialtyId: 'general-medicine' });
    expect(b.json).toMatchObject({ slug: book, edition: '1e', shortLabel: 'SF1' });
    const c = await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } });
    expect(c.json).toMatchObject({ book, number: 1, pages: { from: 1, to: 50 } });
    await call('PUT', `${A}/books/${book}`, { title: 'Sample Textbook of Fixtures', edition: '1e', shortLabel: 'SF1', specialtyId: 'general-medicine' });
    await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } });
    expect(await auditCount()).toBe(2);
  });

  it('a dry run lists every problem with its path and writes nothing', async () => {
    const broken = doc((d) => {
      d.blocks[4].id = 'b-definition'; // a duplicate id
      d.blocks.splice(2, 1); // the question now sits directly under the block that teaches it
      d.questions[0].explanation.whyYourPickFeltRight = { A: 'only one' };
      d.cards[0].sourceBlockId = 'b-missing';
    });
    const r = await call('POST', `${A}/validate`, broken);
    expect(r.status).toBe(200);
    expect(r.json.valid).toBe(false);
    expect(r.json.issues.map((i: Json) => i.path)).toEqual(
      expect.arrayContaining(['blocks.3.id', 'blocks.2', 'questions.0.explanation.whyYourPickFeltRight.C', 'questions.0.explanation.whyYourPickFeltRight.D', 'cards.0.sourceBlockId']),
    );
    const unknownType = await call('POST', `${A}/validate`, doc((d) => d.blocks.push({ type: 'video', id: 'b-video' })));
    expect(unknownType.json.issues[0].path).toMatch(/^blocks\.13/);
    expect((await call('POST', `${A}/validate`, { schemaVersion: 2 })).json.valid).toBe(false);
    const ok = await call('POST', `${A}/validate`, doc());
    expect(ok.json).toMatchObject({ valid: true, summary: { slug, blocks: 13, questions: 2, cards: 2, changes: { removed: [] } } });
    expect((await sql`select 1 from content.topics where slug = ${slug}`).length).toBe(0);
  });

  it('import refuses an invalid document with paths, and a chapter that does not exist', async () => {
    const r = await call('POST', `${A}/import`, doc((d) => {
      d.questions[0].explanation.whyYourPickFeltRight = { A: 'one' };
      d.blocks[4] = { ...d.blocks[4], id: 'b-definition' };
    }));
    expect(r.status).toBe(400);
    const paths = r.json.error.issues.map((i: Json) => i.path);
    expect(paths).toEqual(expect.arrayContaining(['blocks.4.id', 'questions.0.explanation.whyYourPickFeltRight.C']));
    const noChapter = await call('POST', `${A}/import`, doc((d) => (d.topic.chapter = 9)));
    expect(noChapter.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'topic.chapter' }] });
  });

  let v1Hash = '';
  it('imports a draft that learners cannot see; the same import again is a retry', async () => {
    const r = await call('POST', `${A}/import`, doc());
    expect(r.status).toBe(200);
    expect(r.json.topic).toMatchObject({ slug, learnerState: 'unpublished', live: null, draft: { version: 1 } });
    expect(r.json.draft.document.blocks[1].content[1]).toEqual({ text: 'fixed sample data', bold: true });
    expect(r.json.draft.document.blocks[4].content).toEqual([{ text: 'Fixtures are read in order: the first block comes first.' }]);
    v1Hash = r.json.draft.contentHash;
    const before = await auditCount();
    expect((await call('POST', `${A}/import`, doc())).json.draft.contentHash).toBe(v1Hash);
    expect(await auditCount()).toBe(before);
    expect((await call('POST', `${A}/import`, doc((d) => (d.topic.title = 'Changed')))).json.error.code).toBe('CONFLICT');
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).status).toBe(404);
    expect((await call('GET', `/v1/topics/${slug}`)).status).toBe(404); // an admin reading as a learner sees no draft either
    expect((await call('GET', `/v1/books/${book}/toc`, undefined, doctor)).json.chapters).toEqual([]);
  });

  it('sign-off needs the hash the reviewer read; a replaced draft must be reviewed again', async () => {
    const replaced = await call('PUT', `${A}/topics/${slug}/draft`, doc((d) => (d.blocks[1].content[4].text = '!')));
    expect(replaced.json.draft.version).toBe(1);
    const newHash = replaced.json.draft.contentHash;
    expect(newHash).not.toBe(v1Hash);
    const stale = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: v1Hash, note: 'Read it all.' });
    expect([stale.status, stale.json.error.code]).toEqual([409, 'CONFLICT']);
    const mismatch = await call('PUT', `${A}/topics/${slug}/draft`, doc(undefined, 'another-slug'));
    expect(mismatch.json.error.issues).toEqual([{ path: 'topic.slug', message: `must be "${slug}"` }]);
    v1Hash = newHash;
  });

  it('a doctor signs off and publishes; the reader gets blocks, questions, cards and the trust line', async () => {
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: v1Hash, note: 'Read it all.' });
    expect(p.status).toBe(200);
    expect(p.json.topic).toMatchObject({ learnerState: 'live', draft: null, live: { version: 1, reviewedBy: 'Fixture Admin, MD' } });
    expect(p.json.versions[0]).toMatchObject({ version: 1, status: 'published', live: true, signOff: { note: 'Read it all.', by: adminId, selfReviewed: true }, provenance: { draftingModel: 'fixture-writer', reviewModel: 'fixture-reviewer', pages: { from: 10, to: 12 } } });
    const retry = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: v1Hash, note: 'Read it all.' });
    expect(retry.status).toBe(200);
    const read = await call('GET', `/v1/topics/${slug}`, undefined, doctor);
    expect(read.status).toBe(200);
    expect(read.json.version.number).toBe(1);
    expect(read.json.blocks.map((b: Json) => b.type)).toEqual(['heading', 'text', 'table', 'question', 'pearl', 'trap', 'india', 'text', 'list', 'mnemonic', 'case', 'summary', 'algorithm']);
    expect(read.json.questions).toHaveLength(2);
    expect(read.json.cards).toHaveLength(2);
    expect(read.json.warmup).toEqual(['q-order']);
    expect(read.json.trust).toMatchObject({
      book: { slug: book, edition: '1e', shortLabel: 'SF1' },
      chapter: { number: 1, title: 'Fixtures' },
      pages: { from: 10, to: 12 },
      guidelines: ['Sample Guideline 2026'],
      reviewedBy: 'Fixture Admin, MD',
    });
    expect(read.json.blocks[0]).toMatchObject({ type: 'heading', minutes: 4 });
    const toc = await call('GET', `/v1/books/${book}/toc`, undefined, doctor);
    expect(toc.json.chapters[0].topics[0]).toMatchObject({ slug, version: 1, highYield: true });
    expect((await call('GET', '/v1/books', undefined, doctor)).json.books.find((b: Json) => b.slug === book)).toMatchObject({ liveTopics: 1 });
  });

  it('a second version keeps its block ids; learners keep version 1 until it is signed off', async () => {
    const v2 = doc((d) => {
      d.blocks[1].content[4].text = '!';
      d.blocks[4].content = 'Revised pearl: fixtures are read in order.';
      d.blocks.splice(11, 0, { type: 'text', id: 'b-added', content: 'A new paragraph.' });
    });
    const r = await call('POST', `${A}/import`, v2);
    expect(r.json.draft.version).toBe(2);
    expect(r.json.changes.added).toEqual(['b-added']);
    expect(r.json.changes.removed).toEqual([]);
    expect(r.json.changes.kept).toHaveLength(13);
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).json.version.number).toBe(1);
    // A second admin reviews: they must have a name first, because the trust line names them.
    const body = { contentHash: r.json.draft.contentHash, note: 'Pearl revised.' };
    const unnamed = await call('POST', `${A}/topics/${slug}/publish`, body, admin2);
    expect(unnamed.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'reviewer' }] });
    await call('PATCH', '/v1/me', { displayName: 'Second Admin' }, admin2);
    const p = await call('POST', `${A}/topics/${slug}/publish`, body, admin2);
    expect(p.json.versions[0].signOff).toMatchObject({ by: admin2Id, reviewer: 'Second Admin', selfReviewed: false });
    const read = await call('GET', `/v1/topics/${slug}`, undefined, doctor);
    expect(read.json.version.number).toBe(2);
    expect(read.json.trust.reviewedBy).toBe('Second Admin');
    const pearl = read.json.blocks.find((b: Json) => b.id === 'b-pearl');
    expect(pearl.content[0].text).toMatch(/^Revised pearl/);
    const detail = await call('GET', `${A}/topics/${slug}`);
    expect(detail.json.versions.map((v: Json) => [v.version, v.status, v.live])).toEqual([[2, 'published', true], [1, 'published', false]]);
  });

  it('a draft can be discarded; the live version is untouched', async () => {
    await call('POST', `${A}/import`, doc((d) => (d.topic.title = 'A draft to throw away')));
    const r = await call('DELETE', `${A}/topics/${slug}/draft`);
    expect(r.json.topic).toMatchObject({ draft: null, learnerState: 'live' });
    expect(r.json.versions[0]).toMatchObject({ version: 3, status: 'discarded' });
    expect((await call('DELETE', `${A}/topics/${slug}/draft`)).status).toBe(200);
    expect((await call('GET', `${A}/topics/${slug}/draft`)).status).toBe(404);
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).json.version.number).toBe(2);
  });

  it('withdrawing takes the topic away from learners until a new version is signed off', async () => {
    const w = await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'A reported error in the pearl.' });
    expect(w.json.topic).toMatchObject({ learnerState: 'withdrawn', live: null });
    expect(w.json.versions.find((v: Json) => v.version === 2)).toMatchObject({ status: 'published', live: false, withdrawn: { reason: 'A reported error in the pearl.' } });
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).json.error.code).toBe('NOT_FOUND');
    expect((await call('GET', `/v1/books/${book}/toc`, undefined, doctor)).json.chapters).toEqual([]);
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'again, as a retry' })).status).toBe(200);
    const d = await call('POST', `${A}/import`, doc((x) => (x.blocks[4].content = 'Corrected pearl.')));
    // Version 4 drops the block version 2 added: the sign-off confirms exactly that.
    expect(d.json.changes.removed).toEqual(['b-added']);
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: d.json.draft.contentHash, note: 'Fixed.', acceptRemovedBlockIds: ['b-added'] });
    expect(p.status).toBe(200);
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).json.version.number).toBe(4);
  });

  it('two first imports of one topic at once make one topic and one draft', async () => {
    const other = `${slug}-b`;
    const [a, b] = await Promise.all([call('POST', `${A}/import`, doc(undefined, other)), call('POST', `${A}/import`, doc(undefined, other))]);
    expect([a.status, b.status]).toEqual([200, 200]);
    const rows = await sql`select v.status from content.topic_versions v join content.topics t on t.id = v.topic_id where t.slug = ${other}`;
    expect(rows.map((r) => r.status)).toEqual(['draft']);
  });

  it('every write is in the audit trail with its admin and trace id', async () => {
    const r = await call('GET', `${A}/audit`);
    const mine = r.json.entries.filter((e: Json) => e.target.includes(run));
    expect(new Set(mine.map((e: Json) => e.action))).toEqual(
      new Set(['content.book.create', 'content.chapter.create', 'content.draft.import', 'content.draft.replace', 'content.publish', 'content.draft.discard', 'content.withdraw']),
    );
    expect(mine.every((e: Json) => e.traceId && [adminId, admin2Id].includes(e.actorId))).toBe(true);
  });

  it('a phone taken off ADMIN_PHONES is refused at once, with the same token', async () => {
    const demoted = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [] });
    try {
      expect((await call('GET', `${A}/topics`, undefined, admin, demoted)).status).toBe(403);
      expect((await call('GET', '/v1/me', undefined, admin, demoted)).json.role).toBe('doctor');
    } finally {
      await demoted.close();
    }
  });
});
