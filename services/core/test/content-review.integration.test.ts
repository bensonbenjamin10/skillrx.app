import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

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
const WIDE_HOST = 'assets.example.org';

const doc = (topicSlug: string, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = topicSlug;
  d.topic.book = book;
  edit(d);
  return d;
};

let app: NestFastifyApplication;
let wide: NestFastifyApplication;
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
  wide = await buildTestApp({ ...env, CONTENT_ASSET_HOSTS: ['upload.wikimedia.org', WIDE_HOST] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  await call('PATCH', '/v1/me', { displayName: 'Review Admin' });
  await call('PUT', `${A}/books/${book}`, { title: 'Review Book', edition: '2e', shortLabel: 'RB2', specialtyId: 'general-medicine' });
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Review chapter', pages: { from: 1, to: 50 } });
});
afterAll(async () => {
  await app?.close();
  await wide?.close();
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
    await sql`update content.topic_versions v set document = jsonb_set(document, '{topic,title}', '"Edited in the database"')
              from content.topics t where t.id = v.topic_id and t.slug = ${slug} and v.status = 'draft'`;
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: d.json.draft.contentHash, note: 'Read it.' });
    expect([p.status, p.json.error.code]).toEqual([409, 'CONFLICT']);
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).status).toBe(404);
  });

  it('a stored note a tightened rule refuses is still served and shown, but cannot be signed off again', async () => {
    const slug = `wide-${run}`;
    const onWide = (d: Json) => {
      d.blocks[7].url = `https://${WIDE_HOST}/figure.png`;
    };
    expect((await ship(doc(slug, onWide), {}, wide)).status).toBe(200);
    expect((await call('POST', `${A}/import`, doc(slug, onWide))).json.error.issues).toEqual([{ path: 'blocks.7.url', message: expect.stringMatching(/not an allowed asset host/) }]);
    const second = doc(slug, onWide);
    second.topic.title = 'Second';
    const v2 = await call('POST', `${A}/import`, second, admin, wide);
    expect(v2.status).toBe(200);
    // This server allows Wikimedia only. Reading and showing what is stored must not fail.
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).status).toBe(200);
    const shown = await call('GET', `${A}/topics/${slug}/draft`);
    expect([shown.status, shown.json.draft.document.blocks[7].url]).toEqual([200, `https://${WIDE_HOST}/figure.png`]);
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: v2.json.draft.contentHash, note: 'Read it.' });
    expect(p.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'blocks.7.url' }] });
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
    const draft = await call('POST', `${A}/import`, doc(slug, (d) => (d.blocks[4].content = 'Corrected pearl.')));
    const w = await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'An error in the pearl.' });
    expect(w.json.topic).toMatchObject({ learnerState: 'withdrawn', live: null, draft: { version: 2 } });
    expect((await call('GET', `/v1/topics/${slug}`, undefined, doctor)).status).toBe(404);
    expect((await call('GET', `${A}/topics/${slug}/draft`)).json.changes).toMatchObject({ removed: [] });
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: draft.json.draft.contentHash, note: 'Fixed.' });
    expect(p.json.topic).toMatchObject({ learnerState: 'live', live: { version: 2 } });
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
