import { randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DOCTOR_ERASERS, type DoctorEraser } from '../src/platform/erasure';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

/**
 * Account deletion (LEDGER R1-43, platform/erasure.ts): what happens to every table when a doctor's account ends.
 *
 * **Every table of the database is named here, and a new one fails this file until it is.** Adding a table means
 * deciding, in the same PR, which of these it is:
 *
 * - `erased`: rows about a doctor; the context's eraser deletes them. Needs `rows` (what one doctor's row looks like).
 * - `kept`: rows that name a doctor and stay on purpose; `why` says for what. Needs `rows` too: the test proves they stay.
 * - `staff`: an admin's own acts on the content (who edited, who signed off). They stay; an account that still holds
 *   the admin role cannot be deleted at all.
 * - `identity`: identity's own rows, which the deletion request itself removes (the next part of R1-43).
 * - `none`: nothing about any doctor. A column that names a person in such a table fails the test.
 */
type Fate = 'erased' | 'kept' | 'staff' | 'identity' | 'none';
interface Doc {
  id: string;
  phone: string;
  tag: string;
  day: string;
  card: string;
  session: string;
  label: string;
  auth: string;
  grant: string;
}
type Row = Record<string, unknown>;
interface Entry {
  fate: Fate;
  why: string;
  rows?: (d: Doc) => Row;
  /** The column that ties a row to the doctor, when it is not `doctor_id`: [column, the doctor's value]. */
  by?: (d: Doc) => [string, string];
}

const run = String(Date.now()).slice(-8);
const CLIENT = `erasure-client-${run}`;
const NOW = new Date('2026-12-13T08:00:00Z');
const LATER = new Date('2027-01-13T08:00:00Z');
const j = (v: unknown) => ({ json: v });
const erased = (why: string, rows: (d: Doc) => Row, by?: Entry['by']): Entry => ({ fate: 'erased', why, rows, by });
const kept = (why: string, rows: (d: Doc) => Row): Entry => ({ fate: 'kept', why, rows });
const other = (fate: 'staff' | 'identity' | 'none', why: string): Entry => ({ fate, why });
const topic = { topic_slug: 'acute-kidney-injury', topic_version: 1 };

/** In the order the rows are written: a row that points at another comes after it. */
const TABLES: Record<string, Entry> = {
  'identity.doctors': other('identity', 'the account itself: the last row to go'),
  'identity.refresh_tokens': other('identity', 'sign-ins: deleted when the request is made'),
  'identity.code_sends': other('identity', 'by phone number: deleted with the account'),
  'identity.code_checks': other('identity', 'by phone number: deleted with the account'),

  'path.profiles': erased('goal, exam date, reminder time and place', (d) => ({ doctor_id: d.id, segment: 'resident', daily_minutes: 30, timezone: 'Asia/Kolkata', reminder_time: '07:30' })),
  'path.goal_changes': erased('the history of their goal', (d) => ({ doctor_id: d.id, from: j({ examId: 'neet-pg' }), to: j({ examId: 'ini-cet' }), topics_finished: 2 })),

  'learning.positions': erased('where they stopped reading', (d) => ({ doctor_id: d.id, ...topic, block_id: 'b1', at: NOW })),
  'learning.lesson_runs': erased('their runs of an active lesson', (d) => ({ doctor_id: d.id, ...topic, block_id: 'lesson-1', step_ids: j(['s1']), step_id: 's1', outcomes: j({}), at: NOW })),
  'learning.attempts': erased('their answers', (d) => ({ id: randomUUID(), doctor_id: d.id, ...topic, question_id: 'q1', phase: 'note', chosen: 'A', confidence: 'sure', correct: true, counted: true, answered_at: NOW })),
  'learning.completions': erased('the topics they finished', (d) => ({ doctor_id: d.id, ...topic, completed_at: NOW })),
  'learning.cards': erased('their recall cards', (d) => ({ id: d.card, doctor_id: d.id, ...topic, source_kind: 'question', source_id: 'q1', priority: 1, front: j({}), back: j({}), due_on: '2026-12-14' })),
  'learning.card_angles': erased('a card asked another way', (d) => ({ card_id: d.card, topic_version: 1, doctor_id: d.id, stem: 'Which finding points to prerenal AKI?', model: 'test' })),
  'learning.card_reports': erased('a card they reported, in their own words', (d) => ({ doctor_id: d.id, card_id: d.card, ...topic, source_kind: 'question', source_id: 'q1', reason: 'I think option B is right. Dr Asha' })),
  'learning.recall_sessions': erased('their recall sessions', (d) => ({ id: d.session, doctor_id: d.id, local_date: '2026-12-13', queue: j([d.card]) })),
  'learning.recall_answers': erased('how they rated each card', (d) => ({ id: randomUUID(), doctor_id: d.id, session_id: d.session, card_id: d.card, rating: 'hard', channel: 'app', due_on: '2026-12-15', again: false })),
  'learning.recall_checks': erased('what they typed for Rx to check', (d) => ({ id: randomUUID(), doctor_id: d.id, card_id: d.card, session_id: d.session, answer: 'Low urine sodium' })),
  'learning.recall_session_notes': erased("Rx's line about their slips", (d) => ({ session_id: d.session, slips: d.card, doctor_id: d.id, line: 'You mixed up the two indices.' })),
  'learning.rx_asks': erased('what they asked Rx, the answers, and their reports of an answer', (d) => ({ id: randomUUID(), doctor_id: d.id, day: '2026-12-13', question: 'When does a failing kidney need dialysis?', report_reason: 'Not what the note says' })),
  'learning.saved_labels': erased('their labels', (d) => ({ id: d.label, doctor_id: d.id, name: 'Exam', colour: 'teal' })),
  'learning.saved_items': erased('what they saved', (d) => ({ id: randomUUID(), doctor_id: d.id, kind: 'section', topic_slug: topic.topic_slug, anchor_id: 'b1', topic_title: 'Acute kidney injury', title: 'Causes', label_id: d.label, topic_version: 1 })),
  'learning.rx_openers': other('none', "Rx's suggested questions for a passage, the same for every doctor"),

  'billing.meter_days': erased('their reading days', (d) => ({ id: d.day, doctor_id: d.id, local_date: '2026-12-13', timezone: 'Asia/Kolkata', starts_at: NOW, ends_at: LATER })),
  'billing.meter_credits': erased("a day's free minutes", (d) => ({ day_id: d.day, doctor_id: d.id, source: 'free_daily', seconds: 900 })),
  'billing.meter_beats': erased('reading time as it was counted', (d) => ({ id: randomUUID(), doctor_id: d.id, day_id: d.day, topic_slug: topic.topic_slug, block_id: 'b1', claimed_seconds: 15, counted_seconds: 15 })),
  'billing.meter_stops': erased('where the free minutes ran out', (d) => ({ day_id: d.day, topic_slug: topic.topic_slug, doctor_id: d.id, block_id: 'b4', block_index: 3 })),
  'billing.entitlements': kept('the record of a plan that was paid for: tax and refunds', (d) => ({ doctor_id: d.id, plan: 'monthly', status: 'active', period_end: LATER, source: 'web', external_ref: `order_${d.tag}` })),
  'billing.checkouts': kept('the record of an order: tax and refunds', (d) => ({ order_id: `order_${d.tag}`, doctor_id: d.id, plan: 'monthly', amount_paise: 49_900, currency: 'INR', provider: 'razorpay' })),
  'billing.payment_events': kept("the gateway's and the stores' events: ids, amounts and dates, never the person", (d) => ({ provider: 'razorpay', event_id: `evt_${d.tag}`, type: 'payment.captured', doctor_id: d.id, ref: `order_${d.tag}`, outcome: 'granted', payload: j({ event: 'payment.captured', amount: 49_900 }) })),

  'engagement.reminders': erased('the reminders sent to them', (d) => ({ doctor_id: d.id, reading_day: '2026-12-13', due_at: NOW })),
  'messaging.push_devices': erased("their installs' push tokens", (d) => ({ doctor_id: d.id, platform: 'android', token: `ExponentPushToken[${d.tag}]` })),

  'ops.mcp_clients': other('none', 'an AI app that registered itself with the admin connector: a name and its return addresses'),
  'ops.mcp_authorizations': erased("an admin's sign-in to the connector", (d) => ({ id: d.auth, client_id: CLIENT, redirect_uri: 'https://example.com/cb', code_challenge: 'c', expires_at: LATER, doctor_id: d.id })),
  'ops.mcp_grants': erased("the connector's access for that admin", (d) => ({ id: d.grant, doctor_id: d.id, client_id: CLIENT, access_hash: `a-${d.tag}`, access_expires_at: LATER, refresh_hash: `r-${d.tag}`, refresh_expires_at: LATER, authorization_id: d.auth })),
  'ops.mcp_retired_refresh': erased('used refresh tokens of a grant: the database deletes them with the grant', (d) => ({ refresh_hash: `old-${d.tag}`, grant_id: d.grant }), (d) => ['grant_id', d.grant]),
  'ops.mcp_confirmations': erased('a change waiting for their yes', (d) => ({ token_hash: `t-${d.tag}`, doctor_id: d.id, grant_id: d.grant, tool: 'publish_topic', tier: 'live', steps: j([]), summary: j({ title: 'Publish a note' }), expires_at: LATER })),
  'ops.mcp_tool_calls': kept('what an admin did through the connector: the audit trail, as content keeps its own', (d) => ({ doctor_id: d.id, grant_id: d.grant, client_name: 'Claude', tool: 'list_topics', tier: 'read', phase: 'read', outcome: 'ok', args_hash: 'h', duration_ms: 5, trace_id: `trace-${d.tag}` })),

  'content.books': other('none', 'the textbooks'),
  'content.chapters': other('none', 'their chapters'),
  'content.topics': other('none', 'the topics'),
  'content.topic_versions': other('staff', 'who edited and who signed off a note, with the name shown to learners'),
  'content.audit': other('staff', "the content audit trail: an admin's acts"),
  'content.media': other('staff', 'who added a picture or a video'),
  'content.search_passages': other('none', 'the search index of the notes'),
};
/** A column that names a person, by its name. */
const PERSONAL = /doctor|phone|(^|_)by$|actor|admin|reviewer|user|email/;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let erasers: readonly DoctorEraser[];
const doc = (n: number): Doc => ({ id: randomUUID(), phone: `+91969${run.slice(2)}${n}`, tag: `${run}-${n}`, day: randomUUID(), card: randomUUID(), session: randomUUID(), label: randomUUID(), auth: randomUUID(), grant: randomUUID() });
const asha = doc(1); // her account ends
const ravi = doc(2); // his does not

const filled = Object.entries(TABLES).filter(([, e]) => e.rows);
const named = (fate: Fate) => Object.entries(TABLES).filter(([, e]) => e.fate === fate).map(([t]) => t);
const value = (v: unknown) => (v !== null && typeof v === 'object' && 'json' in v ? sql.json((v as { json: never }).json) : v);
const write = async (d: Doc) => {
  await sql`insert into identity.doctors (id, phone_e164) values (${d.id}, ${d.phone})`;
  for (const [table, e] of filled) {
    const row = Object.fromEntries(Object.entries(e.rows!(d)).map(([k, v]) => [k, value(v)])) as Record<string, string>;
    await sql`insert into ${sql(table)} ${sql(row)}`;
  }
};
/** How many rows each filled table holds for the doctor. */
const count = async (d: Doc): Promise<Record<string, number>> => {
  const out: Record<string, number> = {};
  for (const [table, e] of filled) {
    const [column, id] = e.by?.(d) ?? ['doctor_id', d.id];
    out[table] = (await sql`select count(*)::int as n from ${sql(table)} where ${sql(column)} = ${id}`)[0]!.n as number;
  }
  return out;
};
/** Every table with a row that holds the doctor's id anywhere in it: in a column of any name, or inside a JSON value. */
const mentions = async (d: Doc): Promise<string[]> => {
  const out: string[] = [];
  for (const table of await tables()) if ((await sql`select 1 from ${sql(table)} t where t::text like ${`%${d.id}%`} limit 1`).length) out.push(table);
  return out.sort();
};
const tables = async (): Promise<string[]> =>
  (await sql`select table_schema || '.' || table_name as t from information_schema.tables where table_type = 'BASE TABLE' and table_schema not in ('pg_catalog', 'information_schema', 'drizzle') order by 1`).map((r) => r.t as string);
const columns = async (table: string): Promise<string[]> => {
  const [schema, name] = table.split('.') as [string, string];
  return (await sql`select column_name as c from information_schema.columns where table_schema = ${schema} and table_name = ${name}`).map((r) => r.c as string);
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  app = await buildTestApp({ DATABASE_URL: url });
  erasers = app.get(DOCTOR_ERASERS);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('every table has a decision about a doctor who deletes their account', () => {
  it('names every table of the database, and no table that is not there', async () => {
    const real = await tables();
    expect(real.filter((t) => !TABLES[t]), 'a new table: decide what a deleted account leaves in it, and name it in TABLES').toEqual([]);
    expect(Object.keys(TABLES).filter((t) => !real.includes(t))).toEqual([]);
  });

  it('a table said to hold nothing about a doctor has no column that names a person', async () => {
    for (const table of named('none')) expect((await columns(table)).filter((c) => PERSONAL.test(c)), table).toEqual([]);
  });

  it('a table said to hold a doctor or an admin has the column that says so', async () => {
    for (const table of [...named('erased'), ...named('kept')]) {
      const e = TABLES[table]!;
      expect(await columns(table), table).toContain(e.by ? e.by(asha)[0] : 'doctor_id');
    }
    for (const table of named('staff')) expect((await columns(table)).filter((c) => PERSONAL.test(c)).length, table).toBeGreaterThan(0);
  });

  it('there is one eraser for each context that has something to erase, and none for a context that has not', () => {
    const contexts = [...new Set(named('erased').map((t) => t.split('.')[0]!))].sort();
    expect(erasers.map((e) => e.context).sort()).toEqual(contexts);
    expect(contexts).toEqual(['billing', 'engagement', 'learning', 'messaging', 'ops', 'path']);
  });
});

describe('the erasers remove one doctor and leave the next', () => {
  let before: { asha: Record<string, number>; ravi: Record<string, number> };
  const direct = named('erased').filter((t) => !TABLES[t]!.by); // rows an eraser deletes itself, not the database for it

  it('two doctors each have a row in every table that holds a doctor', async () => {
    await sql`insert into ops.mcp_clients (id, client_name, redirect_uris) values (${CLIENT}, 'Claude', '{"https://example.com/cb"}')`;
    for (const d of [asha, ravi]) await write(d);
    before = { asha: await count(asha), ravi: await count(ravi) };
    expect(Object.values(before.asha).every((n) => n === 1)).toBe(true);
    expect(before.ravi).toEqual(before.asha);
    expect(await mentions(asha)).toEqual(['identity.doctors', ...named('erased').filter((t) => t !== 'ops.mcp_retired_refresh'), ...named('kept')].sort());
  });

  it("every one of her rows that is not kept on purpose is gone, and the count says how many", async () => {
    let gone = 0;
    for (const e of erasers) gone += await e.erase(asha.id);
    expect(gone).toBe(direct.length);
    const after = await count(asha);
    for (const table of named('erased')) expect(after[table], table).toBe(0);
  });

  it('what is kept is still there, and her id is nowhere else in the database', async () => {
    const after = await count(asha);
    for (const table of named('kept')) expect(after[table], table).toBe(1);
    expect(await mentions(asha)).toEqual(['identity.doctors', ...named('kept')].sort());
  });

  it("the kept record of an admin's calls no longer points at the grant that is gone", async () => {
    expect((await sql`select grant_id from ops.mcp_tool_calls where doctor_id = ${asha.id}`)[0]!.grant_id).toBeNull();
    expect((await sql`select grant_id from ops.mcp_tool_calls where doctor_id = ${ravi.id}`)[0]!.grant_id).toBe(ravi.grant);
  });

  it('the other doctor has lost nothing', async () => {
    expect(await count(ravi)).toEqual(before.ravi);
  });

  it('run again, and for an id that holds nothing, an eraser removes nothing and does not fail', async () => {
    for (const e of erasers) {
      expect(await e.erase(asha.id), e.context).toBe(0);
      expect(await e.erase(randomUUID()), e.context).toBe(0);
    }
    expect(await count(ravi)).toEqual(before.ravi);
  });

  it('the erasers run in any order', async () => {
    const third = doc(3);
    await write(third);
    let gone = 0;
    for (const e of [...erasers].reverse()) gone += await e.erase(third.id);
    expect(gone).toBe(direct.length);
    expect(await mentions(third)).toEqual(['identity.doctors', ...named('kept')].sort());
  });
});
