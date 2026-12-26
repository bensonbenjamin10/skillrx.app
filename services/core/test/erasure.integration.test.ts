import { randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { METER_LOCK } from '../src/modules/billing/repository/meter.repository';
import { REPORT_LOCK } from '../src/modules/learning/repository/card-reports.repository';
import { ASK_LOCK } from '../src/modules/learning/repository/rx-asks.repository';
import { SAVED_LOCK } from '../src/modules/learning/repository/saved.repository';
import { DOCTOR_ERASERS, type DoctorEraser } from '../src/platform/erasure';
import { LOCKS } from '../src/platform/locks';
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
 * - `staff`: an admin's own acts on the content (who edited, who signed off). They stay. (The next part of R1-43
 *   refuses to delete an account that still holds the admin role.)
 * - `identity`: identity's own rows, which the deletion request itself removes (the next part of R1-43).
 * - `none`: nothing about any doctor.
 *
 * **A table that stays (`kept`, `staff`, `none`) also names every one of its columns, and a new column fails this file
 * until it is named.** Adding one means deciding that it holds nothing about the person beyond what `why` says: no
 * name, phone, email, address or free text of theirs (PR 72 review, M2).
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
  /** Every column of a table that stays, separated by spaces. */
  columns?: string;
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
const kept = (why: string, columns: string, rows: (d: Doc) => Row): Entry => ({ fate: 'kept', why, columns, rows });
const stays = (fate: 'staff' | 'none', why: string, columns: string): Entry => ({ fate, why, columns });
const identity = (why: string): Entry => ({ fate: 'identity', why });
const topic = { topic_slug: 'acute-kidney-injury', topic_version: 1 };

/** In the order the rows are written: a row that points at another comes after it. */
const TABLES: Record<string, Entry> = {
  'identity.doctors': identity('the account itself: the last row to go'),
  'identity.refresh_tokens': identity('sign-ins: deleted when the request is made'),
  'identity.code_sends': identity('by phone number: deleted with the account'),
  'identity.code_checks': identity('by phone number: deleted with the account'),
  'identity.ad_measurement_changes': identity('her ad measurement choices: deleted with the account (cascade, ADR-0023)'),
  'identity.erasures': kept(
    'the request to delete the account and when it was done: the record that it was asked for and carried out',
    'doctor_id request_id requested_at requested_by admin_id due_on erase_after state erasing_since finished_at',
    (d) => ({ doctor_id: d.id, request_id: randomUUID(), requested_at: NOW, due_on: '2027-01-12', erase_after: LATER }),
  ),

  'path.profiles': erased('goal, exam date, reminder time and place', (d) => ({ doctor_id: d.id, segment: 'resident', daily_minutes: 30, timezone: 'Asia/Kolkata', reminder_time: '07:30' })),
  'path.plan_settings': erased('the days they set and what they asked to read first', (d) => ({ doctor_id: d.id, days: j([{ date: '2026-12-18', minutes: 0 }]), version: 1 })),
  'path.plan_says': erased('how many typed requests Rx read for them on their latest reading day', (d) => ({ doctor_id: d.id, day: '2026-12-14', count: 3 })),
  'path.goal_changes': erased('the history of their goal', (d) => ({ doctor_id: d.id, from: j({ examId: 'neet-pg' }), to: j({ examId: 'ini-cet' }), topics_finished: 2 })),

  'learning.positions': erased('where they stopped reading', (d) => ({ doctor_id: d.id, ...topic, block_id: 'b1', at: NOW })),
  'learning.lesson_runs': erased('their runs of an active lesson', (d) => ({ doctor_id: d.id, ...topic, block_id: 'lesson-1', step_ids: j(['s1']), step_id: 's1', outcomes: j({}), at: NOW })),
  'learning.attempts': erased('their answers, tapped or spoken (`source`, R1-25 P5)', (d) => ({ id: randomUUID(), doctor_id: d.id, ...topic, question_id: 'q1', phase: 'note', chosen: 'A', confidence: 'unasked', source: 'voice', correct: true, counted: true, answered_at: NOW })),
  'learning.completions': erased('the topics they finished', (d) => ({ doctor_id: d.id, ...topic, completed_at: NOW })),
  'learning.cards': erased('their recall cards', (d) => ({ id: d.card, doctor_id: d.id, ...topic, source_kind: 'question', source_id: 'q1', priority: 1, front: j({}), back: j({}), due_on: '2026-12-14' })),
  'learning.card_angles': erased('a card asked another way', (d) => ({ card_id: d.card, topic_version: 1, doctor_id: d.id, stem: 'Which finding points to prerenal AKI?', model: 'test' })),
  'learning.card_reports': erased('a card they reported, in their own words', (d) => ({ doctor_id: d.id, card_id: d.card, ...topic, source_kind: 'question', source_id: 'q1', reason: 'I think option B is right. Dr Asha' })),
  'learning.note_reports': erased('an error they reported in a note, in their own words', (d) => ({ id: randomUUID(), doctor_id: d.id, ...topic, kind: 'block', target_id: 'b1', what: 'fact', words: 'The dose is wrong. Dr Asha' })),
  'learning.recall_sessions': erased('their recall sessions', (d) => ({ id: d.session, doctor_id: d.id, local_date: '2026-12-13', queue: j([d.card]) })),
  'learning.recall_answers': erased('how they rated each card', (d) => ({ id: randomUUID(), doctor_id: d.id, session_id: d.session, card_id: d.card, rating: 'hard', channel: 'app', due_on: '2026-12-15', again: false })),
  'learning.recall_checks': erased('what they typed for Rx to check', (d) => ({ id: randomUUID(), doctor_id: d.id, card_id: d.card, session_id: d.session, answer: 'Low urine sodium' })),
  'learning.recall_session_notes': erased("Rx's line about their slips", (d) => ({ session_id: d.session, slips: d.card, doctor_id: d.id, line: 'You mixed up the two indices.' })),
  'learning.rx_asks': erased('what they asked Rx, the answers, and their reports of an answer', (d) => ({ id: randomUUID(), doctor_id: d.id, day: '2026-12-13', question: 'When does a failing kidney need dialysis?', report_reason: 'Not what the note says' })),
  'learning.saved_labels': erased('their labels', (d) => ({ id: d.label, doctor_id: d.id, name: 'Exam', colour: 'teal' })),
  'learning.saved_items': erased('what they saved', (d) => ({ id: randomUUID(), doctor_id: d.id, kind: 'section', topic_slug: topic.topic_slug, anchor_id: 'b1', topic_title: 'Acute kidney injury', title: 'Causes', label_id: d.label, topic_version: 1 })),
  'learning.highlight_batches': erased('the calls that kept their highlights', (d) => ({ id: randomUUID(), doctor_id: d.id, topic_slug: topic.topic_slug, body_hash: 'h', outcome: j([]) })),
  'learning.highlights': erased('their highlights in notes', (d) => ({ id: randomUUID(), doctor_id: d.id, batch_id: randomUUID(), n: 1, topic_slug: topic.topic_slug, topic_version: 1, block: 'b1', origin: 'doctor' })),
  'learning.ink_changes': erased('the changes they made to their handwriting', (d) => ({ id: randomUUID(), doctor_id: d.id, topic_slug: topic.topic_slug, applied: true, step: 1 })),
  'learning.ink_strokes': erased('their handwriting', (d) => ({ id: randomUUID(), doctor_id: d.id, topic_slug: topic.topic_slug, block: 'b1', section: '', topic_version: 1, block_print: 'b1:x', tool: 'pen', colour: 'ink', size: 20, space: 'px', side: 'left', points: Buffer.from([1, 0, 0]), point_count: 1, change_id: randomUUID() })),
  'learning.ink_items': erased('what a change erased, hid or kept', (d) => ({ doctor_id: d.id, change_id: randomUUID(), target_id: randomUUID(), kind: 'erase', topic_slug: topic.topic_slug })),
  'learning.ink_revs': erased('their handwriting counter on a note', (d) => ({ doctor_id: d.id, topic_slug: topic.topic_slug, rev: 1 })),
  'learning.listen_places': erased('where they stopped listening to a note (R1-25 P5)', (d) => ({ doctor_id: d.id, ...topic, section_id: 'h1', sentence_id: 'b2:1', voice: 'standard', at: NOW, finished_at: NOW })),
  'learning.watch_later': erased('the videos and lessons they kept to watch later (R1-25 P6)', (d) => ({ doctor_id: d.id, topic_slug: topic.topic_slug, block_id: 'b-video', add_id: randomUUID(), kind: 'video', media_ref: 'mr-murmur', title: 'MR murmur', duration_sec: 68, topic_version: 1, source: 'listen', state: 'waiting', added_at: NOW, state_at: NOW })),
  'learning.watch_later_spent': erased('the Watch later adds they undid or that changed nothing (R1-25 P6)', (d) => ({ add_id: randomUUID(), doctor_id: d.id, topic_slug: topic.topic_slug, block_id: 'b-video', at: NOW, undone_at: NOW })),
  'learning.section_notes': erased('their typed notes on sections', (d) => ({ id: randomUUID(), doctor_id: d.id, topic_slug: topic.topic_slug, section: '', text: 'Mine.', topic_version: 1, step: 1, body_hash: 'h' })),
  'learning.rx_openers': stays('none', "Rx's suggested questions for a passage, the same for every doctor", 'topic_slug topic_version block_id part segment suggestions created_at'),
  'learning.rx_demo_counts': stays('none', "the website demo's counts for a day (ADR-0021): visitors with no account, under hashes, deleted once the day is over", 'day kind key count'),

  'billing.meter_days': erased('their reading days', (d) => ({ id: d.day, doctor_id: d.id, local_date: '2026-12-13', timezone: 'Asia/Kolkata', starts_at: NOW, ends_at: LATER })),
  'billing.meter_credits': erased("a day's free minutes", (d) => ({ day_id: d.day, doctor_id: d.id, source: 'free_daily', seconds: 900 })),
  'billing.meter_beats': erased('reading and listening time as it was counted, and when (`mode`, `counted_from`, R1-25 P4)', (d) => ({ id: randomUUID(), doctor_id: d.id, day_id: d.day, topic_slug: topic.topic_slug, block_id: 'b1', claimed_seconds: 15, counted_seconds: 15, mode: 'listen', counted_from: NOW })),
  'billing.meter_listen_spans': erased('listening they did offline, as it was counted (R1-25 P4)', (d) => ({ id: randomUUID(), doctor_id: d.id, day_id: d.day, topic_slug: topic.topic_slug, block_id: 'b2', started_at: NOW, seconds: 300, counted_seconds: 300 })),
  'billing.meter_stops': erased('where the free minutes ran out', (d) => ({ day_id: d.day, topic_slug: topic.topic_slug, doctor_id: d.id, block_id: 'b4', block_index: 3 })),
  'billing.entitlements': kept('the record of a plan that was paid for: tax and refunds', 'id doctor_id plan status period_start period_end source store external_ref will_renew anchor_day last_event_at created_at updated_at', (d) => ({ doctor_id: d.id, plan: 'monthly', status: 'active', period_end: LATER, source: 'web', external_ref: `order_${d.tag}` })),
  'billing.grant_audit': erased("an admin's grant of a plan to them, or its end, with the admin's reason (R1-185); the grant's entitlement row is kept", (d) => ({ action: 'grant', doctor_id: d.id, admin_id: randomUUID(), entitlement_id: randomUUID(), plan: 'yearly', period_start: NOW, period_end: LATER, reason: 'testing', trace_id: `trace-${d.tag}` })),
  'billing.checkouts': kept('the record of an order: tax and refunds', 'order_id doctor_id plan amount_paise currency provider status payment_id created_at updated_at', (d) => ({ order_id: `order_${d.tag}`, doctor_id: d.id, plan: 'monthly', amount_paise: 49_900, currency: 'INR', provider: 'razorpay' })),
  'billing.payment_events': kept("the gateway's and the stores' events: ids, amounts and dates, never the person", 'id provider event_id type doctor_id ref outcome payload received_at', (d) => ({ provider: 'razorpay', event_id: `evt_${d.tag}`, type: 'payment.captured', doctor_id: d.id, ref: `order_${d.tag}`, outcome: 'granted', payload: j({ event: 'payment.captured', amount: 49_900 }) })),

  'engagement.reminders': erased('the reminders sent to them', (d) => ({ doctor_id: d.id, reading_day: '2026-12-13', due_at: NOW })),
  'engagement.nudge_settings': erased('their pause, nudge switches and when they last opened the app', (d) => ({ doctor_id: d.id, paused_until: LATER, last_open_at: NOW })),
  'engagement.waitlist': stays('none', "the website's \"Tell me when it opens\" list (ADR-0022): numbers typed by visitors with no account, sealed, never linked to a doctor; a number leaves from the site, and a deleted doctor's number by PHONE_ERASERS as the erasure begins (account-deletion narrative, steps 8, 9 and 12)", 'id phone_key phone_sealed specialty_id consent_version created_at notified_at'),
  'engagement.waitlist_counts': stays('none', "the website waitlist's counts for a day (ADR-0022): under hashes, deleted once the day is over", 'day kind key count'),
  'messaging.push_devices': erased("their installs' push tokens", (d) => ({ doctor_id: d.id, platform: 'android', token: `ExponentPushToken[${d.tag}]` })),
  'messaging.deliveries': erased('what became of each message sent to them', (d) => ({ doctor_id: d.id, channel: 'push', provider_id: `tk-${d.tag}`, token: `ExponentPushToken[${d.tag}]`, sent_at: NOW })),

  'ops.mcp_clients': stays('none', "an AI app that registered itself with the admin connector: the app's name and its return addresses", 'id client_name redirect_uris created_at'),
  'ops.mcp_authorizations': erased("an admin's sign-in to the connector", (d) => ({ id: d.auth, client_id: CLIENT, redirect_uri: 'https://example.com/cb', code_challenge: 'c', expires_at: LATER, doctor_id: d.id })),
  'ops.mcp_grants': erased("the connector's access for that admin", (d) => ({ id: d.grant, doctor_id: d.id, client_id: CLIENT, access_hash: `a-${d.tag}`, access_expires_at: LATER, refresh_hash: `r-${d.tag}`, refresh_expires_at: LATER, authorization_id: d.auth })),
  'ops.mcp_retired_refresh': erased('used refresh tokens of a grant: the database deletes them with the grant', (d) => ({ refresh_hash: `old-${d.tag}`, grant_id: d.grant }), (d) => ['grant_id', d.grant]),
  'ops.mcp_confirmations': erased('a change they previewed (and any admin\'s preview of a change to them: see the test below)', (d) => ({ token_hash: `t-${d.tag}`, doctor_id: d.id, grant_id: d.grant, tool: 'publish_topic', tier: 'live', steps: j([]), summary: j({ title: 'Publish a note' }), expires_at: LATER })),
  'ops.mcp_tool_calls': kept('what an admin did through the connector: the audit trail, as content keeps its own', 'id doctor_id grant_id client_name tool tier phase outcome args_hash error_code duration_ms trace_id created_at', (d) => ({ doctor_id: d.id, grant_id: d.grant, client_name: 'Claude', tool: 'list_topics', tier: 'read', phase: 'read', outcome: 'ok', args_hash: 'h', duration_ms: 5, trace_id: `trace-${d.tag}` })),

  'content.books': stays('none', 'the textbooks', 'id slug title short_label edition specialty_id pages_verified created_at updated_at'),
  'content.book_parts': stays('none', "a book's numbered parts, as printed", 'id book_id number title created_at updated_at'),
  'content.book_sections': stays('none', 'the numbered sections inside a part, as printed', 'id part_id number title created_at updated_at'),
  'content.chapters': stays('none', 'their chapters', 'id book_id number part part_id section_id title page_from page_to created_at updated_at'),
  'content.topics': stays('none', 'the topics', 'id slug chapter_id sort_order live_version_id withdrawn_at created_at updated_at'),
  'content.topic_versions': stays(
    'staff',
    "who edited and who signed off a note (`edited_by`, `signed_off_by`), and the signer's public name as learners saw it (`reviewer_display`)",
    'id topic_id version status schema_version document content_hash source_book_slug source_book_title source_book_short_label source_edition source_chapter_number source_chapter_title source_page_from source_page_to drafting_model drafted_at review_model meta outline checks edited_by signed_off_by self_reviewed reviewer_display sign_off_note signed_off_at withdrawn_at withdraw_reason created_at updated_at',
  ),
  'content.audit': stays('staff', "the content audit trail: an admin's acts on a note or a file (`actor_id`)", 'id at actor_id action target version detail trace_id'),
  'content.media': stays('staff', 'who added a picture or a video (`created_by`)', 'id kind status sha256 width height bytes content_type variants provenance provider provider_ref title duration_sec part_of part_from part_to source_duration_sec created_by created_at updated_at'),
  'content.search_passages': stays(
    'none',
    'the search index of the notes',
    'id topic_id version_id book_id kind anchor_id part seq block_type title section section_id text page_from page_to segments topic_segments text_hash tsv embedding embed_model embedded_at embed_failures created_at',
  ),
  'content.concept_homes': stays('none', 'where each concept is taught: the live note that declares it (ADR-0025)', 'slug topic_id version_id book_id block_id section name definition created_at'),
  'content.concept_links': stays('none', 'where live notes link a concept', 'id topic_id version_id book_id slug block_id part section_id section line seq segments topic_segments created_at'),
  'content.concept_questions': stays('none', 'the questions of live notes that name a concept', 'topic_id version_id slug question_id correct'),
  'content.listen_scripts': stays('none', "Listen's script of a published version (R1-25 P2a): what the voice says, built from the note", 'version_id topic_id rules_version recording_version lexicon_version lexicon_hash script chars failed_code failures voice_key keys built_at'),
  'content.listen_recordings': stays(
    'none',
    "Listen's recorded audio of notes, one row per file (R1-25 P2a): the note's words and their times; nothing about a doctor",
    'key kind voice voice_key input input_chars status priority attempts next_try_at claimed_until lease_token last_error last_error_item object_key bytes duration_ms timings chars_billed recorded_at created_at',
  ),
  'content.listen_spend': stays('none', "Listen's record of characters billed by a voice, one row per vendor call (R1-25 P2a): the daily budget; nothing about a doctor", 'id voice key chunk_key chars at'),

  'updates.saves': erased('the updates they saved', (d) => ({ doctor_id: d.id, article_id: randomUUID() })),
  'updates.opens': erased('the newest version of each update they opened', (d) => ({ doctor_id: d.id, article_id: randomUUID(), version: 1 })),
  'updates.asks': erased("how many answers of Rx about updates they had in a day; the question's words are not kept", (d) => ({ id: randomUUID(), doctor_id: d.id, article_id: randomUUID(), day: '2026-12-13' })),
  'updates.questions': erased('what they asked a reviewing doctor about an update, with its answer', (d) => ({ id: randomUUID(), doctor_id: d.id, article_id: randomUUID(), words: 'Does this hold in dengue? Dr Asha' })),
  'updates.articles': stays('staff', "daily updates (ADR-0038): who signed one off (`reviewer_id`), and the signer's public name as learners saw it (`checked_by`)", 'id slug origin find_id draft draft_hash draft_claims draft_reading draft_at sent_back_for live live_hash live_version corrections specialties published_at checked_at checked_by reviewer_id withdrawn_at withdrawn_for created_at'),
  'updates.events': stays('staff', "an admin's acts on an update (`actor_id`)", 'id article_id what actor_id detail trace_id at'),
  'updates.finds': stays('none', 'what the content engine found at public sources', 'id specialty_id source_name url text_url title snippet published_on india state why tries text caught_up found_at'),
  'updates.catch_ups': stays('none', "each specialty's last catch-up of updates", 'specialty_id day state run_id claimed_at pauses written note'),
  'updates.engine_days': stays('none', "the content engine's days", 'specialty_id day state run_id claimed_at found written note'),
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let erasers: readonly DoctorEraser[];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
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
/** Every table with a row that holds the doctor's id or phone anywhere in it: in a column of any name, or inside a JSON value. */
const mentions = async (d: Doc): Promise<string[]> => {
  const out: string[] = [];
  for (const table of await tables())
    if ((await sql`select 1 from ${sql(table)} t where t::text like ${`%${d.id}%`} or t::text like ${`%${d.phone}%`} limit 1`).length) out.push(table);
  return out.sort();
};
/** An admin's preview of a change to another doctor's credentials, as `set_doctor_credentials` stores it. */
const previewNaming = (d: Doc, admin: string) =>
  sql`insert into ops.mcp_confirmations ${sql({
    token_hash: `about-${d.tag}`,
    doctor_id: admin,
    tool: 'set_doctor_credentials',
    tier: 'draft',
    steps: sql.json([{ method: 'PUT', path: `/v1/admin/doctors/${d.id}/credentials`, body: { credentials: 'MD' }, label: 'Save credentials' }]),
    summary: sql.json({ headline: 'Set credentials for Asha Rao', after: null }),
    expires_at: LATER,
  })}`;
const previewsNaming = async (d: Doc) => (await sql`select count(*)::int as n from ops.mcp_confirmations where steps::text like ${`%${d.id}%`}`)[0]!.n as number;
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

  it('names every column of a table that stays, so a new column is a decision too', async () => {
    for (const table of [...named('kept'), ...named('staff'), ...named('none')])
      expect((await columns(table)).sort(), `${table}: a new column. Can it hold anything about the person? Then name it in TABLES`).toEqual(TABLES[table]!.columns!.split(' ').sort());
  });

  it('a table said to hold a doctor has the column that says so', async () => {
    for (const table of [...named('erased'), ...named('kept')]) {
      const e = TABLES[table]!;
      expect(await columns(table), table).toContain(e.by ? e.by(asha)[0] : 'doctor_id');
    }
  });

  it('there is one eraser for each context that has something to erase, and none for a context that has not', () => {
    const contexts = [...new Set(named('erased').map((t) => t.split('.')[0]!))].sort();
    expect(erasers.map((e) => e.context).sort()).toEqual(contexts);
    expect(contexts).toEqual(['billing', 'engagement', 'learning', 'messaging', 'ops', 'path', 'updates']);
  });
});

describe('the erasers remove one doctor and leave the next', () => {
  let before: { asha: Record<string, number>; ravi: Record<string, number> };
  const admin = randomUUID();
  const direct = named('erased').filter((t) => !TABLES[t]!.by); // rows an eraser deletes itself, not the database for it

  it('two doctors each have a row in every table that holds a doctor', async () => {
    await sql`insert into ops.mcp_clients (id, client_name, redirect_uris) values (${CLIENT}, 'Claude', '{"https://example.com/cb"}')`;
    for (const d of [asha, ravi]) await write(d);
    for (const d of [asha, ravi]) await previewNaming(d, admin); // an admin who is neither of them set their credentials
    before = { asha: await count(asha), ravi: await count(ravi) };
    expect(Object.values(before.asha).every((n) => n === 1)).toBe(true);
    expect(before.ravi).toEqual(before.asha);
    expect(await mentions(asha)).toEqual(['identity.doctors', ...named('erased').filter((t) => t !== 'ops.mcp_retired_refresh'), ...named('kept')].sort());
  });

  it("every one of her rows that is not kept on purpose is gone, and the count says how many", async () => {
    let gone = 0;
    for (const e of erasers) gone += await e.erase(asha.id);
    expect(gone).toBe(direct.length + 1); // and the admin's preview that named her
    expect(await previewsNaming(asha)).toBe(0);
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

  it('the other doctor has lost nothing, nor the preview that names him', async () => {
    expect(await count(ravi)).toEqual(before.ravi);
    expect(await previewsNaming(ravi)).toBe(1);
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

  it("an eraser waits for the doctor's own writes: a reading beat that lands meanwhile cannot stop it (review M1, L3)", async () => {
    const writer = postgres(url, { max: 1, onnotice: () => undefined });
    const locks: Array<[string, number]> = [['billing', METER_LOCK], ['learning', REPORT_LOCK], ['learning', ASK_LOCK], ['learning', SAVED_LOCK], ['updates', LOCKS.updatesDoctor]];
    try {
      for (const [context, lock] of locks) {
        const d = doc(4 + locks.findIndex((l) => l[1] === lock));
        await write(d);
        const eraser = erasers.find((e) => e.context === context)!;
        let done = false;
        let erasing: Promise<number> = Promise.resolve(-1);
        // A phone whose token still has minutes to live writes, under the lock its route takes.
        await writer.begin(async (tx) => {
          await tx`select pg_advisory_xact_lock(${lock}, hashtext(${d.id}))`;
          erasing = eraser.erase(d.id).finally(() => (done = true));
          await sleep(150);
          expect(done, `${context} did not wait for lock ${lock}`).toBe(false);
          if (lock === METER_LOCK)
            await tx`insert into billing.meter_beats ${tx({ id: randomUUID(), doctor_id: d.id, day_id: d.day, topic_slug: topic.topic_slug, block_id: 'b2', claimed_seconds: 15, counted_seconds: 15 })}`;
        });
        const rows = Object.keys(TABLES).filter((t) => t.startsWith(`${context}.`) && TABLES[t]!.fate === 'erased').length;
        expect(await erasing, context).toBe(lock === METER_LOCK ? rows + 1 : rows); // the beat went with the day it pointed at
      }
    } finally {
      await writer.end();
    }
  });
});
