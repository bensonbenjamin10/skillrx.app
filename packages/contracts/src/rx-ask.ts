import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { route } from './route';

/**
 * Ask Rx (R1-21; boards "Ask Rx, richer", approved 13 Dec 2026; ADR-0014 §6). A doctor selects a line of a note, or
 * asks from Search, and Rx answers only from passages the server itself retrieved from their notes. The answer is a
 * lead line and typed parts; numbered marks point at the exact lines it used, in the version it was answered from.
 * The app sends anchors, never note text. Free with the note (no reading minutes), capped per day.
 */
export const RX_ASKS_PER_DAY = 30;
export const RX_QUESTION_MAX = 300;
/** A follow-up chain is at most this many turns deep. */
export const RX_TURNS_MAX = 5;

/** A place in a note (ADR-0008): the block, and the row, item or node within it when the selection is one. */
export const RxAnchor = z.strictObject({ block: ContentId, part: ContentId.optional() });
export type RxAnchor = z.infer<typeof RxAnchor>;

/**
 * `askId` is made by the app (a uuid): a retry asks once. `topic` + `anchor`: the line the doctor selected in the
 * note they are reading; without them the question is asked of all their notes (from Search). `parentId`: the ask
 * this follows up (same doctor), so Rx knows what was said.
 */
export const RxAskBody = z
  .strictObject({
    askId: z.uuid(),
    question: z.string().trim().min(2).max(RX_QUESTION_MAX),
    topic: Slug.optional(),
    anchor: RxAnchor.optional(),
    parentId: z.uuid().optional(),
  })
  .refine((b) => !b.anchor || !!b.topic, { path: ['topic'], message: 'an anchor needs its topic' });
export type RxAskBody = z.infer<typeof RxAskBody>;

const TopicRef = z.object({ slug: Slug, title: z.string() });

/**
 * A numbered mark (the app draws the same number in the note, as Rx's overlay: ADR-0009 `reader.highlight`): the
 * block, the part (table row, list item, node) and table cell when it is in one, and the characters Rx used.
 * `range` counts UTF-16 units in that part's text (its spans joined, as stored); null marks the whole part or block.
 */
export const RxMark = z.object({
  n: z.number().int().min(1),
  block: z.string(),
  part: z.string().nullable(),
  /** The column of a table row's cell, from 0. */
  cell: z.number().int().nonnegative().nullable(),
  range: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).nullable(),
  /** The strip's line while Rx shows this mark ("The clue that points to cancer"). */
  label: z.string(),
});
export type RxMark = z.infer<typeof RxMark>;

const Cell = z.object({ text: z.string(), mark: z.number().int().min(1).nullable() });

/** The typed parts of an answer, in the order Rx gives them. A sketch part comes with the pen (R1-24). */
export const RxPart = z.discriminatedUnion('type', [
  /** A comparison built from the note: two column heads, rows of a label and two cells. */
  z.object({ type: z.literal('compare'), columns: z.tuple([z.string(), z.string()]), rows: z.array(z.object({ label: z.string(), cells: z.tuple([Cell, Cell]) })) }),
  /** A line that rests on one place in the note. */
  z.object({ type: z.literal('point'), text: z.string(), mark: z.number().int().min(1).nullable() }),
  z.object({ type: z.literal('text'), text: z.string() }),
  /** One label of a labelled picture in the open note: the app lights it on the note's own picture (`image.showLabel`). */
  z.object({ type: z.literal('label'), block: z.string(), label: z.string(), text: z.string() }),
  /** A range of a video in the open note (`media.playRange`): seconds, and the chapter when it is one. */
  z.object({
    type: z.literal('clip'),
    block: z.string(),
    title: z.string(),
    chapter: z.object({ id: z.string(), number: z.number().int().min(1), title: z.string() }).nullable(),
    from: z.number().int().nonnegative(),
    to: z.number().int().positive(),
    durationSec: z.number().int().positive(),
  }),
]);
export type RxPart = z.infer<typeof RxPart>;

/** "From your note:" chips: one per cited section. Tapping opens it (`reader.open`). No page numbers. */
export const RxSource = z.object({ topic: TopicRef, label: z.string(), block: z.string() });
export type RxSource = z.infer<typeof RxSource>;

export const RxAnswer = z.object({
  /** One short line, shown bold. */
  lead: z.string(),
  parts: z.array(RxPart),
  /** Numbered 1…N in answer order, all in the open note. Empty when asked from Search, or when the note changed. */
  marks: z.array(RxMark),
  sources: z.array(RxSource),
  /** Two short follow-ups Rx suggests. */
  askNext: z.array(z.string()).max(2),
});
export type RxAnswer = z.infer<typeof RxAnswer>;

/** What the note does not give, and what it does say (with its source), never a guess. */
export const RxNotInNote = z.object({ missing: z.string(), says: z.string().nullable(), sources: z.array(RxSource) });
export type RxNotInNote = z.infer<typeof RxNotInNote>;

/** What Rx is reading, shown while it works: section and what in it ("The four causes", "table of causes"). */
export const RxReading = z.object({ topic: TopicRef, section: z.string(), what: z.string() });
export type RxReading = z.infer<typeof RxReading>;

/**
 * An ask as the app sees it. `reading`: Rx is still working; the app asks again (GET) about every second, up to
 * {@link RX_ANSWER_WAIT_MS}. `unavailable`: Rx is busy or down ("Try again"; it did not count against the day).
 * `noteChanged`: the note was republished since the answer, so its marks are withheld (the answer stays as text).
 * `check`: a real question of this note that teaches the selected line (`check.run`); Rx never answers it.
 */
export const RX_ANSWER_WAIT_MS = 12_000;
export const RxAsk = z.object({
  askId: z.uuid(),
  state: z.enum(['reading', 'answer', 'notInNote', 'unavailable']),
  question: z.string(),
  topic: TopicRef.nullable(),
  /** The note version answered from; null from Search. */
  version: z.number().int().nullable(),
  reading: z.array(RxReading),
  answer: RxAnswer.nullable(),
  notInNote: RxNotInNote.nullable(),
  check: z.object({ questionId: z.string(), block: z.string().nullable() }).nullable(),
  noteChanged: z.boolean(),
  /** Asks left today after this one. */
  left: z.number().int().nonnegative(),
  reported: z.boolean(),
});
export type RxAsk = z.infer<typeof RxAsk>;
export const RxAskResponse = z.object({ ask: RxAsk });
export type RxAskResponse = z.infer<typeof RxAskResponse>;

export const RxAskParams = z.strictObject({ id: z.uuid() });

/** The sheet's opening rows for a selected line: two questions and whether "Check me on this" can be offered. */
export const RxOpenersBody = z.strictObject({ topic: Slug, anchor: RxAnchor });
export type RxOpenersBody = z.infer<typeof RxOpenersBody>;
export const RxOpenersResponse = z.object({
  suggestions: z.array(z.string()).max(2),
  check: z.object({ questionId: z.string(), block: z.string().nullable() }).nullable(),
  left: z.number().int().nonnegative(),
});
export type RxOpenersResponse = z.infer<typeof RxOpenersResponse>;

export const RxReportBody = z.strictObject({ reason: z.string().trim().min(1).max(500).optional() });
export type RxReportBody = z.infer<typeof RxReportBody>;
export const RxReportResponse = z.object({ askId: z.uuid(), reportedAt: z.iso.datetime() });
export type RxReportResponse = z.infer<typeof RxReportResponse>;

/** Admin: answers doctors reported, newest first. No doctor is named. */
export const RxReportsQuery = z.strictObject({ limit: z.coerce.number().int().min(1).max(100).default(30) });
export const RxReportItem = z.object({
  askId: z.uuid(),
  reportedAt: z.iso.datetime(),
  reason: z.string().nullable(),
  topic: z.string().nullable(),
  version: z.number().int().nullable(),
  block: z.string().nullable(),
  question: z.string(),
  state: z.string(),
  /** The answer as text: lead, then each part on its own line. */
  answer: z.string().nullable(),
});
export type RxReportItem = z.infer<typeof RxReportItem>;
export const RxReportList = z.object({ reports: z.array(RxReportItem) });
export type RxReportList = z.infer<typeof RxReportList>;

export const rxAskRoutes = {
  openers: route({ method: 'POST', path: '/v1/rx/openers', body: RxOpenersBody, response: RxOpenersResponse, auth: true }),
  ask: route({ method: 'POST', path: '/v1/rx/ask', body: RxAskBody, response: RxAskResponse, auth: true }),
  get: route({ method: 'GET', path: '/v1/rx/asks/:id', params: RxAskParams, response: RxAskResponse, auth: true }),
  report: route({ method: 'POST', path: '/v1/rx/asks/:id/report', params: RxAskParams, body: RxReportBody, response: RxReportResponse, auth: true }),
  reports: route({ method: 'GET', path: '/v1/admin/rx/reports', response: RxReportList, admin: true }),
} as const;
