import type { Highlight, HighlightColour, HighlightDrop, HighlightStyle, KeepHighlightsBody, RxAnchor } from '@skillrx/contracts';

/**
 * A doctor's highlights in a note (R1-51), the pure part: what a place is, whether a stored highlight still fits the
 * live note, and what becomes of each mark of one call. Nothing here reads the note: content answers each place with
 * whether the live note has it and, for a range, a fingerprint of the words there.
 */
export interface Place {
  block: string;
  part: string | null;
  cell: number | null;
  range: [number, number] | null;
}

/** A highlight as stored. `print`: content's fingerprint of the words under its range when it was made; null without a range. */
export interface StoredHighlight extends Place {
  id: string;
  doctorId: string;
  batchId: string;
  n: number;
  topicSlug: string;
  topicVersion: number;
  print: string | null;
  origin: 'doctor' | 'rx';
  askId: string | null;
  label: string | null;
  style: HighlightStyle;
  colour: HighlightColour;
  createdAt: Date;
}

/** How a mark is drawn (R1-24a). */
export interface Look {
  style: HighlightStyle;
  colour: HighlightColour;
}
export const lookOf = (m: { style?: HighlightStyle; colour?: HighlightColour }): Look => ({ style: m.style ?? 'highlight', colour: m.colour ?? 'yellow' });
const sameLook = (a: Look, b: Look) => a.style === b.style && a.colour === b.colour;

/**
 * A mark of one call, ready to judge: its place, Rx's line, the app's id for it (if any), the look a new highlight
 * takes, and `names`: the look the mark itself named (null: none, or a mark of Rx's). Only a named look restyles a
 * highlight she has (review M1: an older app, or "Keep them" on her red underline, never turns it yellow).
 */
export interface MarkIn {
  n: number;
  place: Place;
  label: string | null;
  id: string | null;
  look: Look;
  names: Partial<Look> | null;
}

/** What a doctor's mark names of a look; null when it names none, and always for Rx's marks. */
export const namedLook = (origin: 'doctor' | 'rx', m: { style?: HighlightStyle; colour?: HighlightColour }): Partial<Look> | null =>
  origin === 'rx' || (!m.style && !m.colour) ? null : { ...(m.style ? { style: m.style } : {}), ...(m.colour ? { colour: m.colour } : {}) };

/** What content says of a place in the live note. */
export type PlaceNow = { ok: true; print: string | null } | { ok: false };

/** What became of one mark, as stored with its call: the highlight (new, or `already` there), or why it was dropped. */
export interface MarkOutcome {
  n: number;
  id: string | null;
  already: boolean;
  reason: HighlightDrop | null;
  /** An `already` highlight this call restyled: its look before and the look it was given. The call's Undo puts `was` back only where the row still has `to` (review M2). */
  was?: Look;
  to?: Look;
}

export const placeOf = (a: RxAnchor): Place => ({ block: a.block, part: a.part ?? null, cell: a.cell ?? null, range: a.range ?? null });

export const anchorOf = (p: Place): RxAnchor => ({ block: p.block, ...(p.part !== null ? { part: p.part } : {}), ...(p.cell !== null ? { cell: p.cell } : {}), ...(p.range !== null ? { range: p.range } : {}) });

/** One string per place of a note: two highlights of a doctor never share it. */
export const placeKey = (p: Place): string => JSON.stringify([p.block, p.part, p.cell, p.range?.[0] ?? null, p.range?.[1] ?? null]);

/**
 * Whether the live note still has what was highlighted. Without a range: the place is there (an edit inside a list
 * does not lose a mark on the list). With one: the same words are at the same place.
 */
export const fitsNow = (h: Pick<StoredHighlight, 'print'>, now: PlaceNow | undefined): boolean => !!now && now.ok && (h.print === null || now.print === h.print);

export const highlightView = (h: StoredHighlight, fits: boolean): Highlight => ({
  id: h.id,
  anchor: anchorOf(h),
  origin: h.origin,
  askId: h.askId,
  label: h.label,
  style: h.style,
  colour: h.colour,
  version: h.topicVersion,
  fits,
  at: h.createdAt.toISOString(),
});

/** Rx's line for a mark, kept only for a mark kept from Rx: trimmed, and nothing when empty. */
export const labelOf = (origin: KeepHighlightsBody['origin'], label: string | undefined): string | null => (origin.by === 'rx' ? label?.trim() || null : null);

/**
 * The same call in one string, whatever order its keys or marks came in: what tells a call sent again from another
 * call under the same id. The service hashes it.
 */
export function bodyKey(b: KeepHighlightsBody): string {
  const marks = [...b.marks].sort((x, y) => x.n - y.n).map((m) => {
    // A mark without an id or a look hashes as before R1-24a, so a call queued by an older app still matches its record.
    // A look named outright is another call than none (it restyles; none does not).
    const extra = m.id || m.style || m.colour ? [m.id ?? null, m.style ?? null, m.colour ?? null] : [];
    return [m.n, placeKey(placeOf(m.anchor)), labelOf(b.origin, m.label), ...extra];
  });
  return JSON.stringify([b.topic, b.version, b.origin.by, b.origin.by === 'rx' ? b.origin.turn : null, marks]);
}

/** A mark to add, and the highlight of the doctor's it takes the place of (one there that no longer fits). */
export interface Addition {
  n: number;
  place: Place;
  print: string | null;
  label: string | null;
  replaces: string | null;
  /** The app's id for it; null: made here. */
  id: string | null;
  look: Look;
}

export type Judged =
  | { n: number; reason: HighlightDrop }
  | { n: number; already: string; restyle?: { to: Look; was: Look } }
  | { n: number; sameAs: number }
  | { n: number; add: Addition };

/**
 * What becomes of each mark, in the order sent.
 * - A place the note does not have is dropped (`place`).
 * - A place the doctor has highlighted, and that still fits, is `already`: nothing is added. A doctor's mark that
 *   names another style or colour restyles it (R1-24a); a mark that names none leaves its look.
 * - A highlight there that no longer fits (other words at the same range since a republish), or that her eraser hid
 *   (`hidden`, Pen part 5b), is replaced: it was not drawn, and left in place it would let nothing new be made there.
 * - A second mark of the call on the same place is the first one's highlight.
 * - An app id that names another highlight (`taken`: ids already used, by anyone) is dropped (`idTaken`).
 * - Past `room` (what the note's limit leaves), the rest are dropped (`limit`), never the whole call.
 */
export function judge(marks: readonly MarkIn[], now: readonly PlaceNow[], existing: readonly StoredHighlight[], room: number, taken: ReadonlySet<string> = new Set(), hidden: ReadonlySet<string> = new Set()): Judged[] {
  const there = new Map(existing.map((h) => [placeKey(h), h]));
  const mine = new Map<string, number>();
  let left = room;
  return marks.map((m, i): Judged => {
    const at = now[i];
    if (!at || !at.ok) return { n: m.n, reason: 'place' };
    const key = placeKey(m.place);
    const first = mine.get(key);
    // The first mark of the call on a place decides its look (review L4).
    if (first !== undefined) return { n: m.n, sameAs: first };
    const prior = there.get(key);
    if (prior && !hidden.has(prior.id) && fitsNow(prior, at)) {
      const was: Look = { style: prior.style, colour: prior.colour };
      const to: Look = { ...was, ...m.names };
      return sameLook(was, to) ? { n: m.n, already: prior.id } : { n: m.n, already: prior.id, restyle: { to, was } };
    }
    if (m.id && taken.has(m.id)) return { n: m.n, reason: 'idTaken' };
    // A replaced one that did not fit was not counted, so the new one takes room as any other.
    if (left <= 0) return { n: m.n, reason: 'limit' };
    left -= 1;
    mine.set(key, m.n);
    return { n: m.n, add: { n: m.n, place: m.place, print: at.print, label: m.label, replaces: prior?.id ?? null, id: m.id, look: m.look } };
  });
}

/**
 * The call's outcome once its additions have ids (`ids`: by the mark's `n`). An addition with no id was not written:
 * its app id was taken by another doctor's highlight at the same moment (`idTaken`).
 */
export function outcomeOf(judged: readonly Judged[], ids: ReadonlyMap<number, string>): MarkOutcome[] {
  const idOf = new Map<number, string>();
  return judged.map((j): MarkOutcome => {
    if ('reason' in j) return { n: j.n, id: null, already: false, reason: j.reason };
    const id = 'already' in j ? j.already : 'sameAs' in j ? idOf.get(j.sameAs) : ids.get(j.n);
    if (!id) return { n: j.n, id: null, already: false, reason: 'idTaken' };
    idOf.set(j.n, id);
    return { n: j.n, id, already: !('add' in j), reason: null, ...('restyle' in j && j.restyle ? { was: j.restyle.was, to: j.restyle.to } : {}) };
  });
}
