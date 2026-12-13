import { z } from 'zod';
import { Slug } from './content-blocks';
import { route } from './route';
import { RxAnchor } from './rx-ask';

/**
 * A doctor's own highlights in a note (R1-51; ADR-0009 §3: "Kept, it becomes the doctor's own mark through the
 * ordinary route, with `origin: rx` recorded"). A highlight is a place, never words: the block, the part (row, item,
 * node) and table cell when it is in one, and a range of UTF-16 units in that part's text, as `RxAnchor` has them.
 * The app draws it over the note it already has. One call keeps several (Rx's marks under an answer: "Keep them"),
 * and that call can be undone as a whole while its toast is up.
 */
export const HIGHLIGHTS_PER_TOPIC_MAX = 300;
/** Most marks one call keeps (Rx draws at most 6; a selection across parts is several). */
export const HIGHLIGHT_BATCH_MAX = 20;

/** Who made it: the doctor's own highlighter, or Rx in the ask `turn`, kept by the doctor. */
export const HighlightOrigin = z.discriminatedUnion('by', [z.strictObject({ by: z.literal('doctor') }), z.strictObject({ by: z.literal('rx'), turn: z.uuid() })]);
export type HighlightOrigin = z.infer<typeof HighlightOrigin>;

/**
 * One mark to keep. `n` is the app's number for it in this call (Rx's mark number), which the reply uses to say what
 * became of it. `label`: Rx's line for the mark; kept only with `origin: rx` (trimmed; an empty one is not kept).
 */
export const HighlightMark = z.strictObject({ n: z.number().int().min(1).max(99), anchor: RxAnchor, label: z.string().max(200).optional() });
export type HighlightMark = z.infer<typeof HighlightMark>;

/**
 * `version`: the note version on screen (for Rx's marks, the ask's `version`). When it is not the live version every
 * mark is dropped with `noteChanged`: a range counts characters of a text the server no longer serves.
 */
export const KeepHighlightsBody = z
  .strictObject({ topic: Slug, version: z.number().int().min(1), origin: HighlightOrigin, marks: z.array(HighlightMark).min(1).max(HIGHLIGHT_BATCH_MAX) })
  .refine((b) => new Set(b.marks.map((m) => m.n)).size === b.marks.length, { path: ['marks'], message: 'each mark has its own n' });
export type KeepHighlightsBody = z.infer<typeof KeepHighlightsBody>;

export const Highlight = z.object({
  id: z.uuid(),
  anchor: RxAnchor,
  origin: z.enum(['doctor', 'rx']),
  /** The ask it was kept from; null for the doctor's own. */
  askId: z.uuid().nullable(),
  label: z.string().nullable(),
  /** The note version it was made on. */
  version: z.number().int(),
  /**
   * False: the live note no longer has this place, or (for a range) no longer has these words there. The app draws
   * nothing for it. A highlight on a whole block, row or item fits for as long as the note has that block, row or item.
   */
  fits: z.boolean(),
  at: z.iso.datetime(),
});
export type Highlight = z.infer<typeof Highlight>;

/** Why a mark was not kept. `noteChanged`: the note was republished. `place`: the note has no such place. `limit`: the note is full. */
export const HIGHLIGHT_DROPS = ['noteChanged', 'place', 'limit'] as const;
export type HighlightDrop = (typeof HIGHLIGHT_DROPS)[number];

/**
 * What became of each mark, in the order sent. `already`: the doctor had this place highlighted; nothing was added
 * for it, and undoing this call leaves it. Sent again (the same id and body), the call answers the same and writes
 * nothing, except that a highlight removed since is in neither list; after its Undo both lists are empty.
 */
export const KeepHighlightsResponse = z.object({
  kept: z.array(z.object({ n: z.number().int(), highlight: Highlight, already: z.boolean() })),
  dropped: z.array(z.object({ n: z.number().int(), reason: z.enum(HIGHLIGHT_DROPS) })),
});
export type KeepHighlightsResponse = z.infer<typeof KeepHighlightsResponse>;

/** The doctor's highlights in one note, in the order made. `version`: the live version `fits` was judged against. */
export const HighlightsResponse = z.object({ topic: Slug, version: z.number().int(), highlights: z.array(Highlight), limit: z.number().int() });
export type HighlightsResponse = z.infer<typeof HighlightsResponse>;

export const HighlightsRemovedResponse = z.object({ removed: z.number().int().nonnegative() });
export type HighlightsRemovedResponse = z.infer<typeof HighlightsRemovedResponse>;

const SlugOnly = z.object({ slug: Slug }).strict();
const Batch = z.object({ batchId: z.uuid() }).strict();
const Id = z.object({ id: z.uuid() }).strict();

export const highlightRoutes = {
  /** 404 when the note is not live. Nothing here is reading: the meter is not asked and no note text comes back. */
  list: route({ method: 'GET', path: '/v1/learning/topics/:slug/highlights', params: SlugOnly, response: HighlightsResponse, auth: true }),
  /**
   * Keep 1 to {@link HIGHLIGHT_BATCH_MAX} marks. `:batchId` is the app's uuid for this call: the same id and body again
   * is the same call (nothing is written twice); the same id with another body, or another doctor's id, is 409
   * CONFLICT. Always 200 for a well-formed body and a live note (404 otherwise): what could not be kept is in
   * `dropped`. With `origin: rx`, `turn` must be the doctor's own ask about this note (400 otherwise). 429
   * RATE_LIMITED past sixty changes a minute. A call sent again answers as before whatever has happened since (the
   * minute's limit, a note no longer live: its highlights then read `fits: false`). An id is spent once used: after
   * a 409, or a reply in which every mark was dropped, a new attempt needs a new id. An empty reply does not mean
   * "undone": a call whose highlights were all removed since answers the same.
   */
  keep: route({ method: 'PUT', path: '/v1/learning/highlights/batches/:batchId', params: Batch, body: KeepHighlightsBody, response: KeepHighlightsResponse, auth: true }),
  /**
   * Undo of a keep: removes the highlights that call added (never an `already` one), for good. Safe to send before
   * the keep has landed, or twice: the keep then writes nothing, however late it arrives. `removed`: how many went
   * now. The Undo of a call the server has is never refused; one for an id it has never seen counts as a change (429
   * RATE_LIMITED past sixty a minute).
   */
  undo: route({ method: 'DELETE', path: '/v1/learning/highlights/batches/:batchId', params: Batch, response: HighlightsRemovedResponse, auth: true }),
  /** Removes one highlight. `removed: 0` when it was not there: removing twice is not an error. */
  remove: route({ method: 'DELETE', path: '/v1/learning/highlights/:id', params: Id, response: HighlightsRemovedResponse, auth: true }),
} as const;
