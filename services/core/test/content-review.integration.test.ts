import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';
import { hashDocument } from '../src/modules/content/service/hash';

// Review round 1 of R1-02: id stability at sign-off, stored-hash and rule re-checks, concurrency, malformed paths.
// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+9193${run}`;
const doctorPhone = `+9192${run}`;
const book = `review-book-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';

const doc = (topicSlug: string, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = topicSlug;
  d.topic.book = book;
  edit(d);
  return d;
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';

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
/** Imports a document as a draft and signs it off; returns the publish response. */
const ship = async (d: Json, extra: Json = {}, on = app) => {
  const imported = await call('POST', `${A}/import`, d, admin, on);
  expect(imported.status).toBe(200);
  return call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.', ...extra }, admin, on);
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  const env = { DATABASE_URL: url, ADMIN_PHONES: [adminPhone] };
  app = await buildTestApp(env);
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  await call('PATCH', '/v1/me', { displayName: 'Review Admin' });
  await call('PUT', `${A}/books/${book}`, { title: 'Review Book', edition: '2e', shortLabel: 'RB2', specialtyId: 'general-medicine' });
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Review chapter', pages: { from: 1, to: 50 } });
});
afterAll(async () => {
  // This run's topics leave the map, so a later suite's taster and path plan over their own (the switch suite did not).
  if (sql)
    await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.slug = ${book})`.catch(() => undefined);
  await app?.close();
  await sql?.end();
});

describe('a published note keeps its anchors: block ids, block types, question answers', () => {
  const slug = `stable-${run}`;

  it('publish is refused when blocks were removed, until the sign-off lists exactly those ids', async () => {
    expect((await ship(doc(slug))).status).toBe(200);
    const next = doc(slug, (d) => {
      d.blocks = d.blocks.filter((b: Json) => !['b-trap', 'b-steps'].includes(b.id));
      d.blocks[4].content = 'A revised pearl.';
    });
    const draft = await call('POST', `${A}/import`, next);
    expect(draft.json.changes.removed).toEqual(['b-trap', 'b-steps']);
    const publish = (accept?: string[]) =>
      call('POST', `${A}/topics/${slug}/publish`, { contentHash: draft.json.draft.contentHash, note: 'Trimmed.', ...(accept ? { acceptRemovedBlockIds: accept } : {}) });
    for (const accept of [undefined, ['b-trap'], ['b-trap', 'b-steps', 'b-pearl']]) {
      const refused = await publish(accept);
      expect([refused.status, refused.json.error.code, refused.json.error.issues[0].path]).toEqual([400, 'VALIDATION_FAILED', 'acceptRemovedBlockIds']);
    }
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).json.version.number).toBe(1);
    const ok = await publish(['b-steps', 'b-trap']);
    expect(ok.status).toBe(200);
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).json.version.number).toBe(2);
  });

  it('a kept block id cannot change type, and a kept question cannot change its answer or options', async () => {
    const retyped = await call('POST', `${A}/import`, doc(slug, (d) => {
      d.blocks = d.blocks.filter((b: Json) => !['b-trap', 'b-steps'].includes(b.id));
      d.blocks[4] = { type: 'text', id: 'b-pearl', content: 'Now prose.' };
    }));
    expect(retyped.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'blocks.4.type' }] });
    const answer = await call('POST', `${A}/validate`, doc(slug, (d) => {
      d.blocks = d.blocks.filter((b: Json) => !['b-trap', 'b-steps'].includes(b.id));
      d.questions[1].correct = 'B';
      d.questions[1].explanation.whyYourPickFeltRight = { A: 'It was right before.', C: 'Order can feel arbitrary.' };
      d.questions[0].options.pop();
      delete d.questions[0].explanation.whyYourPickFeltRight.D;
      delete d.questions[0].explanation.allOptions.D;
    }));
    expect(answer.json.valid).toBe(false);
    expect(answer.json.issues.map((i: Json) => i.path).sort()).toEqual(['questions.0.options', 'questions.1.correct']);
  });
});

describe('sign-off is of the bytes reviewed, under the rules in force', () => {
  it('a sign-off racing a replace never publishes what the reviewer did not read', async () => {
    const slug = `race-${run}`;
    const first = await call('POST', `${A}/import`, doc(slug));
    const reviewed = first.json.draft.contentHash;
    const [replaced, published] = await Promise.all([
      call('PUT', `${A}/topics/${slug}/draft`, doc(slug, (d) => (d.topic.title = 'Changed under the reviewer'))),
      call('POST', `${A}/topics/${slug}/publish`, { contentHash: reviewed, note: 'Read v1.' }),
    ]);
    if (published.status === 200) {
      // The sign-off won: the reviewed bytes are live, and the replace found no draft left.
      expect(published.json.versions[0].contentHash).toBe(reviewed);
      expect(replaced.status).toBe(404);
    } else {
      // The replace won: the stale hash is refused and nothing is live.
      expect([published.status, published.json.error.code]).toEqual([409, 'CONFLICT']);
      expect(replaced.status).toBe(200);
      expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).status).toBe(404);
      const again = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: reviewed, note: 'Read v1.' });
      expect(again.json.error.code).toBe('CONFLICT');
    }
    const live = await sql`select v.content_hash from content.topics t join content.topic_versions v on v.id = t.live_version_id where t.slug = ${slug}`;
    expect(live.map((r) => r.content_hash)).toEqual(published.status === 200 ? [reviewed] : []);
  });

  it('a stored draft that no longer matches its hash is refused at sign-off', async () => {
    const slug = `tamper-${run}`;
    const d = await call('POST', `${A}/import`, doc(slug));
    await sql`update content.topic_versions v set document = jsonb_set(document, '{topic,title}', '"Edited in the database"'), meta = null, outline = null, checks = null
              from content.topics t where t.id = v.topic_id and t.slug = ${slug} and v.status = 'draft'`;
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: d.json.draft.contentHash, note: 'Read it.' });
    expect([p.status, p.json.error.code]).toEqual([409, 'CONFLICT']);
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).status).toBe(404);
  });

  /** The fixture as schema version 1 stored it (before ADR-0008): parts without ids. */
  const asV1 = (d: Json): Json => {
    const v1 = structuredClone(d);
    v1.schemaVersion = 1;
    for (const b of v1.blocks as Json[]) {
      if (b.type === 'table') b.rows = b.rows.map((r: Json) => r.cells);
      if (b.type === 'list') b.items = b.items.map((x: Json) => x.text);
      if (b.type === 'summary') b.points = b.points.map((x: Json) => x.text);
      if (b.type === 'case') b.steps = b.steps.map(({ id: _id, ...rest }: Json) => rest);
    }
    return v1;
  };
  /** Rewrites a stored draft as v1 with its v1 hash, as a draft imported before the cut-over is stored. */
  const storeAsV1 = async (slug: string): Promise<string> => {
    const [row] = await sql<{ document: Json }[]>`select v.document from content.topic_versions v join content.topics t on t.id = v.topic_id where t.slug = ${slug} and v.status = 'draft'`;
    const v1 = asV1(row!.document);
    const hash = hashDocument(v1 as never);
    await sql`update content.topic_versions v set document = ${sql.json(v1)}, content_hash = ${hash}, meta = null, outline = null, checks = null
              from content.topics t where t.id = v.topic_id and t.slug = ${slug} and v.status = 'draft'`;
    return hash;
  };

  it('a draft stored as v1 before the cut-over is shown and served as v2, and signed off under its stored hash', async () => {
    const slug = `v1-${run}`;
    await call('POST', `${A}/import`, doc(slug));
    const hash = await storeAsV1(slug);
    const shown = await call('GET', `${A}/topics/${slug}/draft`);
    expect([shown.status, shown.json.draft.contentHash]).toEqual([200, hash]);
    expect(shown.json.draft.document.blocks[2].rows[0].id).toBe('r1');
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: hash, note: 'Read it.' });
    expect(p.status).toBe(200);
    const read = await call('GET', `/v1/topics/${slug}`, undefined, doctor);
    expect(read.status).toBe(200);
    const table = read.json.blocks.find((b: Json) => b.type === 'table');
    expect(table.rows.map((r: Json) => r.id)).toEqual(['r1', 'r2']);
    // The doctor reads it through: position on an upgraded block, then finish.
    const now = new Date().toISOString();
    expect((await call('PUT', `/v1/learning/topics/${slug}/position`, { blockId: table.id, at: now, sentAt: now }, doctor)).status).toBe(200);
    const last = read.json.blocks.at(-1).id as string;
    expect((await call('PUT', `/v1/learning/topics/${slug}/position`, { blockId: last, at: now, sentAt: now }, doctor)).status).toBe(200);
    expect((await call('POST', `/v1/learning/topics/${slug}/complete`, {}, doctor)).status).toBe(200);
    // A v2 revision that keeps the positional ids keeps everything anchored; the stored v1 row is untouched.
    expect((await ship(doc(slug, (d) => (d.topic.title = 'Revised as v2')))).status).toBe(200);
    const [stored] = await sql<{ n: number }[]>`select count(*)::int as n from content.topic_versions v join content.topics t on t.id = v.topic_id where t.slug = ${slug} and v.document->>'schemaVersion' = '1'`;
    expect(stored!.n).toBe(1);
  });

  it('media cannot go live yet: a draft with a media slot or a picture is imported, but refused at sign-off', async () => {
    const own = { origin: 'own', title: 'Ours', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-12' };
    const image = { type: 'image', id: 'b-photo', kind: 'photo', asset: { sha256: 'a'.repeat(64), width: 1600, height: 1200 }, alt: 'A photo', source: own };
    const slot = { type: 'media-slot', id: 'b-slot', wants: 'video', brief: 'Thirty seconds of the cycle', teaches: 'the cycle' };
    for (const [slug, block, why] of [
      [`slot-${run}`, slot, /media slot/],
      [`photo-${run}`, image, /media library/],
    ] as const) {
      const imported = await call('POST', `${A}/import`, doc(slug, (d) => d.blocks.splice(8, 0, block)));
      expect(imported.status).toBe(200);
      const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Read it.' });
      expect(p.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'blocks.8', message: expect.stringMatching(why) }] });
      expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).status).toBe(404);
    }
  });

  it('a replace identical to the live version is refused: there is nothing to review', async () => {
    const slug = `same-${run}`;
    await ship(doc(slug));
    await call('POST', `${A}/import`, doc(slug, (d) => (d.topic.title = 'Next')));
    const r = await call('PUT', `${A}/topics/${slug}/draft`, doc(slug));
    expect([r.status, r.json.error.code]).toEqual([409, 'CONFLICT']);
  });
});

describe('withdrawal, paths and keys', () => {
  it('withdrawing while a draft exists keeps the draft; its sign-off brings the topic back', async () => {
    const slug = `withdraw-${run}`;
    await ship(doc(slug));
    const inToc = async () => ((await call('GET', `/v1/books/${book}/toc`, undefined, doctor)).json.chapters as Array<{ topics: Array<{ slug: string; liveSince: string; reviewedAt: string }> }>).flatMap((c) => c.topics).find((t) => t.slug === slug);
    const first = (await inToc())!;
    expect(first.liveSince).toBe(first.reviewedAt);
    const draft = await call('POST', `${A}/import`, doc(slug, (d) => (d.blocks[4].content = 'Corrected pearl.')));
    const w = await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'An error in the pearl.' });
    expect(await inToc()).toBeUndefined();
    expect(w.json.topic).toMatchObject({ learnerState: 'withdrawn', live: null, draft: { version: 2 } });
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).status).toBe(404);
    expect((await call('GET', `${A}/topics/${slug}/draft`)).json.changes).toMatchObject({ removed: [] });
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: draft.json.draft.contentHash, note: 'Fixed.' });
    expect(p.json.topic).toMatchObject({ learnerState: 'live', live: { version: 2 } });
    // Back after a withdrawal, the note is there to read from this sign-off, not from its first one (the planner
    // asks nothing of the days it was gone).
    const back = (await inToc())!;
    expect(back.liveSince).toBe(back.reviewedAt);
    expect(back.liveSince > first.liveSince).toBe(true);
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).json.trust).toMatchObject({
      book: { shortLabel: 'RB2', title: 'Review Book', edition: '2e' },
      chapter: { number: 1, title: 'Review chapter' },
    });
  });

  it('a malformed slug or chapter number is NOT_FOUND, never a 500', async () => {
    for (const path of ['/v1/topics/Bad_Slug!', '/v1/topics/-x', `/v1/books/${'x'.repeat(80)}/toc`])
      expect((await call('GET', path, undefined, doctor)).json.error.code).toBe('NOT_FOUND');
    for (const n of ['01', '1e1', '+1', '0x1', '1.0'])
      expect((await call('PUT', `${A}/books/${book}/chapters/${n}`, { title: 'X', pages: { from: 1 } })).status).toBe(404);
  });

  it("the live version is always one of the topic's own versions (composite key)", async () => {
    const [a, b] = [`stable-${run}`, `withdraw-${run}`];
    const [other] = await sql`select v.id from content.topic_versions v join content.topics t on t.id = v.topic_id where t.slug = ${b} limit 1`;
    await expect(sql`update content.topics set live_version_id = ${other!.id} where slug = ${a}`).rejects.toThrow(/topics_live_version_fk/);
  });
});
