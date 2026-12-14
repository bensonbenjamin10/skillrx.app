import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { InkAppId } from './ink';
import { route } from './route';

/**
 * Watch later (R1-25 P6; server plan §7 and v2 L5): a doctor's list, per note, of the videos and active lessons she means
 * to come back to. Listen adds what it cannot play (a lesson, a video whose sound does not stand alone, or one she let
 * pass: "Added to Watch later." with Undo); she can also add one by hand. The end-of-note card and My marks read the
 * note's list; she marks an item watched or removes it. Hers alone; meters nothing.
 */

/** Most items one doctor has waiting, over every note (a guard, not a product limit: plan §7). */
export const WATCH_LATER_MAX = 200;

export const WATCH_LATER_KINDS = ['video', 'lesson'] as const;
export const WatchLaterKind = z.enum(WATCH_LATER_KINDS);
export type WatchLaterKind = z.infer<typeof WatchLaterKind>;

/** Where an item came from: Listen passing it (`listen`), or the doctor's own tap (`tap`). */
export const WATCH_LATER_SOURCES = ['listen', 'tap'] as const;
export const WatchLaterSource = z.enum(WATCH_LATER_SOURCES);
export type WatchLaterSource = z.infer<typeof WatchLaterSource>;

/**
 * `waiting`: in her list. `watched`: she marked it watched. `removed`: she removed it. `undone`: its add was undone
 * (only an add's own answer can show `removed` or `undone`; the list holds `waiting` and `watched`).
 */
export const WATCH_LATER_STATES = ['waiting', 'watched', 'removed', 'undone'] as const;
export const WatchLaterState = z.enum(WATCH_LATER_STATES);
export type WatchLaterState = z.infer<typeof WatchLaterState>;

/**
 * One item. `title` and `durationSec` are the live note's (a video part's own length, a lesson's minutes in seconds);
 * `gone: true` when the live note no longer has that video or lesson at that block (a republish dropped it, or put
 * another video there): the item is kept with the words it had when added, and can still be marked or removed.
 * `version`: the note version it was added in.
 */
export const WatchLaterItem = z.object({
  blockId: ContentId,
  kind: WatchLaterKind,
  title: z.string(),
  durationSec: z.number().int().min(0),
  source: WatchLaterSource,
  state: WatchLaterState,
  gone: z.boolean(),
  version: z.number().int().positive(),
  addedAt: z.iso.datetime(),
  watchedAt: z.iso.datetime().nullable(),
});
export type WatchLaterItem = z.infer<typeof WatchLaterItem>;

/**
 * Add a video or lesson of the live note. `id` is the app's id for this add (a uuid made when it is added), so a send
 * again of the same add is the same call and its Undo can name it. The block must be a video or active lesson of the
 * live version (400 `VALIDATION_FAILED` at `blockId` otherwise; 404 when the note is not live).
 */
export const AddWatchLaterBody = z.strictObject({ id: InkAppId, source: WatchLaterSource });
export type AddWatchLaterBody = z.infer<typeof AddWatchLaterBody>;

/**
 * The item after the add. `added`: this add (by its id) is the one that put the item in her list and it is not undone;
 * false when the same video or lesson was waiting already from an earlier add (nothing changed, and an Undo of this add
 * will change nothing either), and for an add that was undone. A send again of an add returns the item as it is now. An
 * add that was undone (also by an Undo that came before it), that changed nothing, or that a later add replaced never
 * puts the item back, however late it is sent again: it answers `added: false` with the item at that block as it is
 * now (`undone` when she has none there). When a republish has put another video or kind of block at that block, an add
 * replaces a waiting item of the old one (it reads `gone` until then).
 */
export const AddWatchLaterResponse = z.object({ item: WatchLaterItem, added: z.boolean() });
export type AddWatchLaterResponse = z.infer<typeof AddWatchLaterResponse>;

/**
 * Undo of one add (the caption's Undo), by the add's id. The item goes back to what it was before that add: out of her
 * list, or watched again if the add had put back the same video she had watched (an add over another video, after a
 * republish, is undone to out of her list). `undone: false` when there was nothing to undo: the add changed nothing, was
 * replaced by a later add or undone already, or she has marked or removed the item since. An Undo that arrives before
 * its add is kept, whatever the block holds, and the add then changes nothing. Always 200 for a well-formed call; never
 * refused by the write guard.
 */
export const UndoWatchLaterBody = z.strictObject({ id: InkAppId });
export type UndoWatchLaterBody = z.infer<typeof UndoWatchLaterBody>;
export const UndoWatchLaterResponse = z.object({ undone: z.boolean() });
export type UndoWatchLaterResponse = z.infer<typeof UndoWatchLaterResponse>;

export const WatchLaterItemResponse = z.object({ item: WatchLaterItem });
export type WatchLaterItemResponse = z.infer<typeof WatchLaterItemResponse>;

export const WatchLaterRemovedResponse = z.object({ removed: z.literal(true) });
export type WatchLaterRemovedResponse = z.infer<typeof WatchLaterRemovedResponse>;

/**
 * Her Watch later for one note: what waits and what she watched, in the live note's order (items gone from the note
 * last, oldest first). `waiting`: how many wait (My marks shows its "Watch later" heading only when this is above 0; an
 * item gone from the note still waits until she removes it). `limit`: {@link WATCH_LATER_MAX}.
 */
export const WatchLaterListResponse = z.object({
  topic: Slug,
  version: z.number().int().positive(),
  items: z.array(WatchLaterItem),
  waiting: z.number().int().min(0),
  limit: z.number().int(),
});
export type WatchLaterListResponse = z.infer<typeof WatchLaterListResponse>;

const SlugOnly = z.strictObject({ slug: Slug });
const Block = z.strictObject({ slug: Slug, blockId: ContentId });

export const watchLaterRoutes = {
  /** 404 when the note is not live. */
  list: route({ method: 'GET', path: '/v1/learning/topics/:slug/watch-later', params: SlugOnly, response: WatchLaterListResponse, auth: true }),
  /**
   * Idempotent by the add's id. 409 `CONFLICT`: that id is another doctor's, or another block's. 409
   * `WATCH_LATER_LIMIT`: {@link WATCH_LATER_MAX} items wait already (one waiting already is never refused).
   */
  add: route({ method: 'PUT', path: '/v1/learning/topics/:slug/watch-later/:blockId', params: Block, body: AddWatchLaterBody, response: AddWatchLaterResponse, auth: true }),
  undo: route({ method: 'POST', path: '/v1/learning/topics/:slug/watch-later/:blockId/undo', params: Block, body: UndoWatchLaterBody, response: UndoWatchLaterResponse, auth: true }),
  /** Marks a waiting item watched (again: no change). 404 when it is not in her list. */
  watched: route({ method: 'POST', path: '/v1/learning/topics/:slug/watch-later/:blockId/watched', params: Block, response: WatchLaterItemResponse, auth: true }),
  /** Takes the item out of her list, waiting or watched; `{ removed: true }` also when it was not there. */
  remove: route({ method: 'DELETE', path: '/v1/learning/topics/:slug/watch-later/:blockId', params: Block, response: WatchLaterRemovedResponse, auth: true }),
} as const;
