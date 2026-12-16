import { decodeInkPoints, encodeInkPoints, INK_CHANGE_POINTS_MAX, INK_POINTS_SHOWN_MAX, INK_STROKES_SHOWN_MAX, inkBounds, inkMarginBounds, type InkChangeBody, type InkDrop, type InkFrame, type InkStroke } from '@skillrx/contracts';

/**
 * A doctor's ink on a note (R1-24b, Pen plan v2.1), as pure rules: what shows, where each stroke is anchored, and what
 * a change's first arrival takes. Storage and locks are the repository's; content's block prints come in as data.
 */

/** Most strokes kept with their points per note per doctor, shown or not (N-H1); the rest are cleared when erased. */
export const INK_STROKES_STORED_MAX = 3000;
/**
 * Most erase and hide ids per note that name nothing of hers yet (kept so a stroke that arrives later stays erased).
 * Past it such an id drops with `notFound`; part 5's compaction ages them out after 30 days.
 */
export const INK_PENDING_MAX = 3000;

/**
 * The guard's weights (the contract's): a change costs 100, each id it names 10, each point it adds 1; 30,000 a minute
 * with a burst of 300,000. Charged on a change's first send only.
 */
export const INK_COST = { change: 100, id: 10, point: 1, perMinute: 30_000, burst: 300_000 } as const;

/** What one change costs against the guard, given the points its strokes add. */
export const inkChangeCost = (body: InkChangeBody, points: number): number =>
  INK_COST.change + INK_COST.id * ((body.add?.length ?? 0) + (body.erase?.length ?? 0) + (body.hide?.length ?? 0) + (body.keep?.length ?? 0)) + INK_COST.point * points;

export interface StoredStroke {
  id: string;
  topicSlug: string;
  block: string;
  section: string;
  after: string | null;
  topicVersion: number;
  blockPrint: string;
  tool: InkStroke['tool'];
  colour: InkStroke['colour'];
  size: number;
  space: InkStroke['space'];
  /** A margin note's side (R1-183), its x from that column edge; null on the column. */
  side: NonNullable<InkStroke['side']> | null;
  /** base64url as the codec spells it; null once cleared. */
  points: string | null;
  pointCount: number;
  changeId: string;
  createdAt: Date;
}

export interface Dropped {
  id: string;
  why: InkDrop;
}

export interface StoredChange {
  id: string;
  topicSlug: string;
  topicVersion: number | null;
  bodyHash: string | null;
  frame: InkFrame | null;
  outcome: Dropped[] | null;
  applied: boolean;
  step: number;
  createdAt: Date;
}

export interface StoredItem {
  changeId: string;
  targetId: string;
  kind: 'erase' | 'hide' | 'keep';
  version: number | null;
  print: string | null;
}

/** Where a stroke is anchored: the version and block print it was written on, or the winning "Keep here". */
export interface Anchor {
  version: number;
  print: string;
}

/** A stored stroke as the list first reads it: without its points (fetched for the strokes that show only, M2). */
export type StrokeHead = Omit<StoredStroke, 'points'> & { cleared: boolean };

export interface Shown<S extends StrokeHead = StrokeHead> {
  stroke: S;
  anchor: Anchor;
}

const appliedItems = (items: readonly StoredItem[], changes: ReadonlyMap<string, StoredChange>, kind: StoredItem['kind']) =>
  items.filter((i) => i.kind === kind && changes.get(i.changeId)?.applied);

/**
 * The strokes that show (H3a, b; order-free): the change that added it is applied, and no applied change erases it.
 * A cleared stroke never shows. Its anchor is the highest version among where it was written and its applied keeps
 * (ties: the change made last; one version has one print for a block, N-M1).
 */
export function shownInk<S extends StrokeHead>(strokes: readonly S[], changes: ReadonlyMap<string, StoredChange>, items: readonly StoredItem[]): Shown<S>[] {
  const erased = new Set(appliedItems(items, changes, 'erase').map((i) => i.targetId));
  const keeps = new Map<string, { anchor: Anchor; at: number }>();
  for (const k of appliedItems(items, changes, 'keep')) {
    const at = changes.get(k.changeId)!.createdAt.getTime();
    const was = keeps.get(k.targetId);
    if (!was || k.version! > was.anchor.version || (k.version === was.anchor.version && at > was.at)) keeps.set(k.targetId, { anchor: { version: k.version!, print: k.print! }, at });
  }
  return strokes.flatMap((s) => {
    if (s.cleared || !changes.get(s.changeId)?.applied || erased.has(s.id)) return [];
    const kept = keeps.get(s.id)?.anchor;
    return [{ stroke: s, anchor: kept && kept.version >= s.topicVersion ? kept : { version: s.topicVersion, print: s.blockPrint } }];
  });
}

/** Highlights an applied change hid (one eraser sweep over ink and words is one change, one Undo: H6). */
export const hiddenHighlights = (changes: ReadonlyMap<string, StoredChange>, items: readonly StoredItem[]): Set<string> =>
  new Set(appliedItems(items, changes, 'hide').map((i) => i.targetId));

/** Free ink fits while the live note has its block with the print it is anchored to. */
export const inkFits = (anchor: Anchor, livePrint: string | undefined): boolean => livePrint === anchor.print;

/** The body that identifies a change: everything but `step` and `applied` (H3e). Null for a bare Undo. */
export function changeBodyKey(b: InkChangeBody): string | null {
  if (!b.add && !b.erase && !b.hide && !b.keep) return null;
  // A frame's drawn widths in one order, so a queue spelled again is the same change (5a review L3).
  const frame = b.frame?.blockWidths ? { ...b.frame, blockWidths: Object.fromEntries(Object.entries(b.frame.blockWidths).sort(([x], [y]) => (x < y ? -1 : 1))) } : (b.frame ?? null);
  return JSON.stringify([b.topic, b.version ?? null, frame, b.add ?? [], b.erase ?? [], b.hide ?? [], b.keep ?? []]);
}

/** What content says of the blocks at the version a change names (PlaceReadService.inkBlocks). */
export interface BlocksAt {
  known: boolean;
  blocks: ReadonlyMap<string, { type: string; print: string; section: string; after: string | null }>;
}

/** Where the doctor already is on this note, and which of the ids named are hers elsewhere. */
export interface InkState {
  /** Her strokes that show on this note, and their points. */
  shown: { strokes: number; points: number };
  /** Her strokes on this note that still hold points (N-H1). */
  stored: number;
  /** Erase and hide ids on this note that name no stroke or highlight of hers yet. */
  pending: number;
  /** Ids of strokes she has on any note (a stroke id added twice is `already`). */
  strokeIds: ReadonlySet<string>;
  /** Her strokes and highlights among the ids named, by id: the note each is on. */
  noteOf: ReadonlyMap<string, string>;
  /** Her strokes among the ids kept, by id: the block each belongs to. */
  blockOf: ReadonlyMap<string, string>;
}

export interface JudgedChange {
  add: StoredStroke[];
  items: StoredItem[];
  dropped: Dropped[];
}

const PICTURES = new Set(['image', 'labelled-image']);

/**
 * Whether a stroke's space suits its block: `box` on a picture and `px` elsewhere; a margin note (`side`, always `px` by
 * the contract) beside any block, a picture too, since it is written beside the block, not on it (R1-183).
 */
const spaceFits = (s: { space: InkStroke['space']; side?: InkStroke['side'] }, type: string): boolean => (s.side ? s.space === 'px' : (s.space === 'box') === PICTURES.has(type));

/**
 * A stroke's bounds. A margin note's come from the column (`frame.width`) and its side, measured from that edge and
 * reaching a wide window's margin ({@link inkMarginBounds}, review m2), never a wide block's `blockWidths` entry; any
 * other stroke's from its space and the block's drawn width.
 */
const strokeBounds = (s: { block: string; space: InkStroke['space']; side?: InkStroke['side'] }, frame: InkFrame) =>
  s.side ? inkMarginBounds(s.side, frame.width) : inkBounds(s.space, frame.blockWidths?.[s.block] ?? frame.width);

/**
 * A change's first arrival (never again: a replay answers its stored outcome). Strokes in order: `noteChanged` (the
 * version was never published), `already`, `place`, `space`, `invalid` (points, or past the change's points), `limit`
 * (the note's shown strokes or points, or its stored strokes). Erase and hide name ids of hers on this note or not seen
 * yet; one on another note is `notFound`, and so is one not seen yet once the note holds INK_PENDING_MAX of those. A keep names a stroke of hers on this note whose block the version has.
 * Points are stored as the codec spells them again (one spelling a stroke).
 */
export function judgeChange(changeId: string, body: InkChangeBody, at: BlocksAt, state: InkState, now: Date): JudgedChange {
  const dropped: Dropped[] = [];
  const add: StoredStroke[] = [];
  const items: StoredItem[] = [];
  const drop = (id: string, why: InkDrop) => dropped.push({ id, why });
  const elsewhere = (id: string) => state.noteOf.has(id) && state.noteOf.get(id) !== body.topic;
  let { strokes, points } = state.shown;
  let stored = state.stored;
  let pending = state.pending;
  let changePoints = 0;
  for (const s of body.add ?? []) {
    const block = at.blocks.get(s.block);
    if (!at.known) drop(s.id, 'noteChanged');
    else if (state.strokeIds.has(s.id)) drop(s.id, 'already');
    else if (!block) drop(s.id, 'place');
    else if (!spaceFits(s, block.type)) drop(s.id, 'space');
    else {
      const read = decodeInkPoints(s.points, strokeBounds(s, body.frame!));
      if (!read.ok || changePoints + read.points.length > INK_CHANGE_POINTS_MAX) drop(s.id, 'invalid');
      else if (strokes + 1 > INK_STROKES_SHOWN_MAX || points + read.points.length > INK_POINTS_SHOWN_MAX || stored + 1 > INK_STROKES_STORED_MAX) drop(s.id, 'limit');
      else {
        changePoints += read.points.length;
        strokes += 1;
        points += read.points.length;
        stored += 1;
        const { id, tool, colour, size, space } = s;
        add.push({ id, topicSlug: body.topic, block: s.block, section: block.section, after: block.after, topicVersion: body.version!, blockPrint: block.print, tool, colour, size, space, side: s.side ?? null, points: encodeInkPoints(read.points), pointCount: read.points.length, changeId, createdAt: now });
      }
    }
  }
  for (const [kind, ids] of [['erase', body.erase], ['hide', body.hide]] as const)
    for (const id of ids ?? []) {
      if (elsewhere(id)) drop(id, 'notFound');
      else if (!state.noteOf.has(id) && ++pending > INK_PENDING_MAX) drop(id, 'notFound');
      else items.push({ changeId, targetId: id, kind, version: null, print: null });
    }
  for (const id of body.keep ?? []) {
    const note = state.noteOf.get(id);
    if (note !== body.topic) drop(id, 'notFound');
    else if (!at.known) drop(id, 'noteChanged');
    else {
      const block = at.blocks.get(state.blockOf.get(id) ?? '');
      if (!block) drop(id, 'place');
      else items.push({ changeId, targetId: id, kind: 'keep', version: body.version!, print: block.print });
    }
  }
  return { add, items, dropped };
}
