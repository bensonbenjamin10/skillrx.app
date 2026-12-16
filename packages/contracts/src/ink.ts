import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { HighlightColour } from './highlights';
import { INK_POINTS_TEXT_MAX } from './ink-codec';
import { route } from './route';

/**
 * A doctor's handwriting on a note (R1-24b, Pen; plan /design/reviews/pen/server-plan.md, v2.1 wins). A stroke belongs
 * to one block: the block under its first point, else the nearest block (a margin, a gap); the app decides, the server
 * checks the note has it. Ink is the doctor's alone: Rx never draws it (`reader.ink` is never Rx's) and nothing here is
 * reading (the meter is not asked; past the day's limit she can still write).
 *
 * Every gesture is a CHANGE with the app's id: strokes added, strokes erased, highlights hidden (an eraser sweep over
 * ink and a word mark is one change, one Undo), dimmed strokes kept where they are now ("Keep here"). A change is
 * applied or not; Undo and Redo send the same change again with the next `step`. Changes may arrive in any order
 * (queued offline, two devices): what shows does not depend on it. A stroke shows when the change that added it is
 * applied and no applied change erases it; a highlight shows when no applied change hides it.
 *
 * SERVED (ADR-0026): list, summary and change (in `routes.ink`) since part 4. `hide` is recorded from part 4 and takes
 * effect on the highlights list with part 5, as does sync (declared here, not yet in `routes`).
 */

/** Per note, per doctor: strokes and points that show. A stroke that would pass either is dropped with `limit`. */
export const INK_STROKES_SHOWN_MAX = 1500;
export const INK_POINTS_SHOWN_MAX = 300_000;
/** Most points one change adds. */
export const INK_CHANGE_POINTS_MAX = 20_000;
/** Most strokes one change adds; most ids one change names in `erase`, `hide` or `keep`. */
export const INK_CHANGE_ADDS_MAX = 500;
export const INK_CHANGE_IDS_MAX = 3000;
/** Most changes one sync call carries; its body limit, in bytes (pack changes by bytes). */
export const INK_SYNC_CHANGES_MAX = 100;
export const INK_BODY_LIMIT = 512 * 1024;

/** The app's id for a stroke, a change or a typed note: any case, answered in lower case; never the nil or max uuid. */
export const InkAppId = z
  .uuid()
  .refine((id) => !/^(0{8}-0{4}-0{4}-0{4}-0{12}|f{8}-f{4}-f{4}-f{4}-f{12})$/i.test(id), { message: 'the nil and max uuids are not ids' })
  .transform((id) => id.toLowerCase());
const AppId = InkAppId;

/** The pen, or the highlighter (a highlighter stroke here is one the app could not match to words, or one on a picture). */
export const INK_TOOLS = ['pen', 'highlighter'] as const;
export const InkTool = z.enum(INK_TOOLS);
export type InkTool = z.infer<typeof InkTool>;

/**
 * Where a stroke's numbers are measured. `box`: shares of a picture's drawn frame (not its title, caption, credit or
 * legend: ink may not start there), in ten-thousandths, with a twentieth of a margin; only on `image` and
 * `labelled-image`, so ink on a picture scales with it. `px`: tenths of a px
 * from the block's top left, at the frame it was written in; every other block (text, tables, algorithms). A margin
 * note (`side`) is `px` measured from the column edge instead (see {@link InkSide}).
 */
export const INK_SPACES = ['px', 'box'] as const;
export const InkSpace = z.enum(INK_SPACES);
export type InkSpace = z.infer<typeof InkSpace>;

/**
 * What the note looked like where she wrote (M2): the reading column's width in px, the text scale (rounded to 0.01),
 * the platform, the app's reader typography version (`layout`, bumped when line metrics change) and the device. Free
 * ink on a `px` block shows in place only where every field but `device` is the same; elsewhere it is a card beside
 * its section ("Written on your tablet · Open as written"). The web never writes ink, so it always shows the card.
 * Margin notes (`side`) are exempt: they show beside their block at any frame, the web too ({@link inkFrameMatters}).
 * `blockWidths`: the drawn width in px of a block in this change (a wide table or algorithm that scrolls, or narrows
 * when a panel opens; since R1-167's device check the apps list every `px` block they write on); ink on such a block is
 * in place only where its entry is the same too. At most one entry per block, only for blocks the change adds strokes to.
 * A margin note's bounds come from the column's width and its side (`inkMarginBounds` in ./ink-codec), never its
 * block's entry.
 */
const FRAME_FIELDS = {
  width: z.number().int().min(200).max(4000),
  textScale: z.number().min(0.5).max(4).refine((s) => Math.abs(Math.round(s * 100) - s * 100) < 1e-6, { message: 'the text scale is rounded to 0.01' }),
  platform: z.enum(['ios', 'android']),
  layout: z.number().int().min(1).max(9999),
  device: z.enum(['phone', 'tablet']),
  blockWidths: z.record(ContentId, z.number().int().min(1).max(20_000)).optional(),
};
export const InkFrame = z.strictObject(FRAME_FIELDS);
export type InkFrame = z.infer<typeof InkFrame>;

/** The codec's string (./ink-codec). Shape only here; a string that does not decode drops its stroke with `invalid`. */
export const InkPointsText = z.string().min(2).max(INK_POINTS_TEXT_MAX).regex(/^[A-Za-z0-9_-]+$/, 'points are base64url');

/**
 * A margin note (R1-183, pen margin boards, D-86): ink written in the side margin beside the column, `left` or `right`.
 * Its block is the one beside where the stroke starts (the one above, in a gap); the app picks it. It is always `px`
 * (a picture's margin note too: it is beside the picture, not on it), and its x is measured from that column edge
 * instead of the block's left, in the same tenths of a px, growing to the right as on the column (so a left note's x is
 * mostly negative, a right note's mostly positive); y from the block's top as always. It is placed by the block's top
 * and the column edge only, so it follows the paragraph through rotation, text size and reflow: it skips the frame
 * match ({@link inkFrameMatters}) and never shows as "Written on your tablet" for its frame. Absent: on the column.
 */
export const INK_SIDES = ['left', 'right'] as const;
export const InkSide = z.enum(INK_SIDES);
export type InkSide = z.infer<typeof InkSide>;

/**
 * Whether a stroke shows over the words only at the frame it was written in (the frame match): column `px` ink does;
 * `box` ink scales with its picture and a margin note (`side`) is placed by its block's top and the column edge, so
 * neither does. The app's one test for it, so the margin exemption is not remembered per screen.
 */
export const inkFrameMatters = (s: { space: InkSpace; side?: InkSide | null }): boolean => s.space === 'px' && !s.side;

/**
 * A stroke as the app adds it. `size`: the line's width, in the space's own units (tenths of a px; ten-thousandths of
 * the picture's width). `side`: a margin note (above); only with `px` (a `box` stroke with a side is refused).
 */
export const NewInkStroke = z
  .strictObject({
    id: AppId,
    block: ContentId,
    tool: InkTool,
    colour: HighlightColour,
    size: z.number().int().min(1).max(2000),
    space: InkSpace,
    side: InkSide.optional(),
    points: InkPointsText,
  })
  .refine((s) => !s.side || s.space === 'px', { path: ['side'], message: 'a margin note is px ink; picture ink has no side' });
export type NewInkStroke = z.infer<typeof NewInkStroke>;

const unique = (ids: readonly string[] | undefined) => !ids || new Set(ids).size === ids.length;
const Ids = z.array(AppId).min(1).max(INK_CHANGE_IDS_MAX);

/**
 * One change, always naming its note (`topic`). `step` orders the sends of one change: first 1, then one more for each
 * Undo or Redo. The highest step wins; a lower one is answered with how the change stands and writes nothing.
 * `applied: false` is the Undo: it needs nothing else but the note (it may come before the change itself, which then
 * writes nothing). A Redo, and any resend, sends the body exactly as first sent (the same `version` and `frame`
 * too), with only `step` changed; an app that cannot keep it sends a new change with new stroke ids. Otherwise `version` (the note version on
 * screen) is needed, and at least one of:
 * - `add`: new strokes (needs `frame`); ids unique within the change;
 * - `erase`: strokes to take away (an id not seen yet is kept, so a stroke added later stays erased);
 * - `hide`: highlights to take away with the same Undo (the app's word mark ids, R1-24a);
 * - `keep`: dimmed strokes to show again where the block is now, against `version` ("Keep here").
 * An id is in at most one of `erase` and `keep`. One change may name ink of one note only.
 */
export const InkChangeBody = z
  .strictObject({
    topic: Slug,
    version: z.number().int().min(1).max(2_147_483_647).optional(),
    step: z.number().int().min(1).max(1_000_000),
    applied: z.literal(false).optional(),
    frame: InkFrame.optional(),
    add: z.array(NewInkStroke).min(1).max(INK_CHANGE_ADDS_MAX).optional(),
    erase: Ids.optional(),
    hide: Ids.optional(),
    keep: Ids.optional(),
  })
  .refine((b) => b.applied === false || b.version !== undefined, { path: ['version'], message: 'a change names the version on screen' })
  .refine((b) => b.applied === false || Boolean(b.add || b.erase || b.hide || b.keep), { path: ['add'], message: 'a change adds, erases, hides or keeps something' })
  .refine((b) => !b.add || b.frame !== undefined, { path: ['frame'], message: 'strokes are added with their frame' })
  .refine((b) => unique(b.add?.map((s) => s.id)) && unique(b.erase) && unique(b.hide) && unique(b.keep), { path: ['add'], message: 'each id once in a change' })
  .refine((b) => !b.erase || !b.keep || !b.keep.some((id) => b.erase!.includes(id)), { path: ['keep'], message: 'a stroke is erased or kept, not both' })
  .refine((b) => !b.frame?.blockWidths || Object.keys(b.frame.blockWidths).every((k) => b.add?.some((s) => s.block === k)), { path: ['frame', 'blockWidths'], message: 'a drawn width is for a block the change adds strokes to' });
export type InkChangeBody = z.infer<typeof InkChangeBody>;

/**
 * Why one stroke or id of a change was not taken, in `dropped`. Judged on the change's first arrival (a replay answers
 * the same), except `gone`, which an Undo or Redo can add:
 * - `invalid`: its points do not decode, are outside the bounds, or are too many for the change;
 * - `space`: `box` on a block that is not a picture, or `px` on a picture without a side (a margin note's `px` is
 *   allowed beside any block, a picture too);
 * - `place`: the version she wrote on has no such block;
 * - `noteChanged`: `version` was never published (a draft, or no such version); every stroke of the change drops;
 * - `limit`: the note is full of ink ("This note is full of ink. Erase some to write more."); the stroke is not kept
 *   (a note at its 3,000 stored strokes first clears the points of its oldest erased strokes to make room);
 * - `already`: a stroke with this id was added by another change;
 * - `notFound`: `keep` names a stroke she does not have, or `erase`, `hide` or `keep` names her ink or highlight on
 *   another note (an id not seen yet at all is kept for later, not dropped);
 * - `gone`: an Undo or Redo that cannot bring a stroke back: an Undo of an erase whose stroke's points were cleared to
 *   make room, or a Redo of strokes whose points were cleared after their change stood undone for 30 days (cleared at
 *   her next new change on that note, at most once a day).
 */
export const INK_DROPS = ['invalid', 'space', 'place', 'noteChanged', 'limit', 'already', 'notFound', 'gone'] as const;
export type InkDrop = (typeof INK_DROPS)[number];

/**
 * How a change stands. `rev`: the doctor's ink counter for the note after it (the list's ETag moves with it).
 * Read leniently, as every ink reply (review M7): her other device may run a newer app that knows more reasons,
 * colours, tools or spaces than this build: an unknown reason reads `invalid`, an unknown colour `ink`, and a stroke
 * with an unknown tool or space is left out of the list.
 */
export const InkChangeResponse = z.object({
  applied: z.boolean(),
  step: z.number().int(),
  rev: z.number().int().nonnegative(),
  dropped: z.array(z.object({ id: z.uuid(), why: z.enum(INK_DROPS).catch('invalid') })),
});
export type InkChangeResponse = z.infer<typeof InkChangeResponse>;

/** A frame on the list, once per change that added strokes; `id` is the change's. A field this build does not know is dropped. */
export const InkFrameEntry = z.object({ ...FRAME_FIELDS, id: z.uuid() });
export type InkFrameEntry = z.infer<typeof InkFrameEntry>;

/**
 * A stroke that shows. `section` (the level-1 heading it was under, '' before the first) and `after` (the block before
 * its block) place it when the block has gone. `version`: the note version it is anchored to (the one she wrote on,
 * or, after "Keep here", the highest version a keep anchored it to). `fits`: false when the live note no longer has the block, or the block has changed since
 * (its print differs): the app shows it dimmed beside the block with "Keep here" and "Delete", never over the words.
 */
export const InkStroke = z.object({
  id: z.uuid(),
  block: ContentId,
  section: z.string(),
  after: ContentId.nullable(),
  tool: InkTool,
  colour: HighlightColour.catch('ink'),
  size: z.number().int(),
  space: InkSpace,
  /** A margin note's side (absent on the column). A side this build does not know leaves the stroke out (M7). */
  side: InkSide.optional(),
  points: z.string(),
  frame: z.uuid(),
  version: z.number().int(),
  fits: z.boolean(),
  at: z.iso.datetime(),
});
export type InkStroke = z.infer<typeof InkStroke>;

/**
 * The doctor's ink on one note: the strokes that show, in no set order (the app sorts by block), with each change's
 * frame once. `used` may pass `limit` (caps are judged when a change first arrives). Highlights an applied change hid
 * are left out of the highlights list. ETag `"<rev>.<liveVersion>.b1"` with `Cache-Control: private, no-cache`; a GET
 * with If-None-Match is 304 when unchanged. The typed client never sends If-None-Match itself: the platform's HTTP
 * cache does, and hands the client its stored copy on a 304.
 */
export const InkResponse = z.object({
  topic: Slug,
  rev: z.number().int().nonnegative(),
  liveVersion: z.number().int(),
  limit: z.object({ strokes: z.number().int(), points: z.number().int() }),
  used: z.object({ strokes: z.number().int(), points: z.number().int() }),
  frames: z.array(InkFrameEntry),
  /** Strokes this build cannot draw (a tool or space it does not know) are left out (M7). */
  strokes: z.array(z.unknown()).transform((xs) => xs.flatMap((x) => { const r = InkStroke.safeParse(x); return r.success ? [r.data] : []; })),
});
export type InkResponse = z.infer<typeof InkResponse>;

/**
 * For "My marks (n)" without points: per block with ink, the strokes that show, how many of them are dimmed (do
 * not fit) and how many are margin notes (`margin`, R1-183; 0 from a server before it), and the typed notes counted.
 * `margin` is part of `strokes`, not beside it: show `strokes` as the count, never `strokes + margin`. No ETag (typed
 * notes have their own counter).
 */
export const InkSummaryResponse = z.object({
  topic: Slug,
  rev: z.number().int().nonnegative(),
  blocks: z.array(z.object({ block: ContentId, section: z.string(), strokes: z.number().int().positive(), dimmed: z.number().int().nonnegative(), margin: z.number().int().nonnegative().default(0) })),
  notes: z.number().int().nonnegative(),
});
export type InkSummaryResponse = z.infer<typeof InkSummaryResponse>;

/** Changes queued offline, in the order made, sent at once. One change id may come twice (drawn, then undone): run in order. */
export const InkSyncBody = z.strictObject({ changes: z.array(z.object({ id: AppId, change: InkChangeBody })).min(1).max(INK_SYNC_CHANGES_MAX) });
export type InkSyncBody = z.infer<typeof InkSyncBody>;

/**
 * One result per change run, in order, each in its own transaction. `error`: that change was refused as a lone PUT
 * would refuse it (`CONFLICT`: the id was used for another body; `NOT_FOUND`: the note was never published); an error
 * this build does not know reads `CONFLICT` (send it again with a new id). `resumeAt`: the rate limit stopped the call
 * at this index (results hold the changes before it); send the rest from there after `retryAfterSeconds`. When the
 * limit stops the very first change, the call is a plain 429 with `retryAfterSeconds`.
 */
export const InkSyncResponse = z.object({
  results: z.array(z.union([z.object({ id: z.uuid(), ok: z.literal(true), answer: InkChangeResponse }), z.object({ id: z.uuid(), ok: z.literal(false), error: z.enum(['CONFLICT', 'NOT_FOUND']).catch('CONFLICT') })])),
  resumeAt: z.number().int().nonnegative().optional(),
  retryAfterSeconds: z.number().int().positive().optional(),
});
export type InkSyncResponse = z.infer<typeof InkSyncResponse>;

const SlugOnly = z.object({ slug: Slug }).strict();
const ChangeId = z.object({ changeId: AppId }).strict();

/**
 * Retries (M7): 5xx, 408, 429 and no network: send again with the same id and step. 409 CONFLICT: the id was used for
 * another body: a new id. 400: an app bug; logged, the gesture dropped ("Couldn't save"). 429 carries
 * `retryAfterSeconds`; an Undo or Redo of a change the server holds is never limited. The rate is weighted: each point
 * added, 10 per id (added, erased, hidden or kept), 100 per change; 30,000 a minute with a burst of 300,000.
 */
export const inkRoutes = {
  /** 404 when the note is not live. The web reads ink too. */
  list: route({ method: 'GET', path: '/v1/learning/topics/:slug/ink', params: SlugOnly, response: InkResponse, auth: true }),
  summary: route({ method: 'GET', path: '/v1/learning/topics/:slug/ink/summary', params: SlugOnly, response: InkSummaryResponse, auth: true }),
  /**
   * Apply, undo or redo one change. 200 for a well-formed body naming a note that is or was live; what was not taken is
   * in `dropped`. A bare Undo (nothing but the note) is taken for any well-formed slug: it may come before its change.
   */
  change: route({ method: 'PUT', path: '/v1/learning/ink/changes/:changeId', params: ChangeId, body: InkChangeBody, response: InkChangeResponse, auth: true, bodyLimit: INK_BODY_LIMIT }),
  /** A malformed change makes the whole call 400 (then send them one by one). */
  sync: route({ method: 'POST', path: '/v1/learning/ink/sync', body: InkSyncBody, response: InkSyncResponse, auth: true, bodyLimit: INK_BODY_LIMIT }),
} as const;
