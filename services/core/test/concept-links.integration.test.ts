import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION, TopicRead } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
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

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body: unknown, tok = admin) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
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
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('concept links: a note teaches a concept, others link it, and the link follows its home (R1-20a)', () => {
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
    // C was refused while A taught X; now it can be signed off, and B's link leads there.
    await publish(doc(note('c'), undefined, [{ slug: X, definition: 'Other words.' }]));
    expect((await read(note('b'))).concepts).toEqual([expect.objectContaining({ slug: X, definition: [{ text: 'Other words.' }], home: expect.objectContaining({ topic: note('c') }) })]);
  });
});
