import type { Block } from '@skillrx/contracts';
import { createContext, useCallback, useContext, useMemo, useRef, useSyncExternalStore } from 'react';
import type { InkLine } from '../ink/engine';
import { PEN_ON } from '../ink/flag';
import { pictureRatios } from '../ink/plan';
import { NO_STEPS, shownLines, type PenSteps } from '../ink/pen/steps';
import type { NoteInkSource } from '../ink/useNoteInk';
import { pageLabel, type Section } from '../model';
import type { LinkLook } from '../concepts/peek';
import type { MarkRow } from './markRows';
import { inkRows, inkSpots, spotsKey, spotsOf, withInk } from './inkRows';

/** Her ink as My marks shows it (R1-170): its rows, how they join her other marks, and "Show my ink". */
export interface InkMarks {
  /** One row per block with ink. */
  rows: readonly MarkRow[];
  /** Her other marks with the ink rows, in the note's order. */
  merge: (rows: readonly MarkRow[]) => MarkRow[];
  /** Where each row's picture is drawn from (read by the rows themselves, only while My marks is open). */
  source: NoteInkSource;
  ratios: ReadonlyMap<string, number>;
  /** Every block of the note on screen, by id: a row draws its block's words or picture (R1-178). */
  blocks: ReadonlyMap<string, Block>;
  /** A block's page ref as the reader prints it after its last line ("H21 p.134"), for the crop's words (R1-178 M2). */
  pageRef: (block: Block) => string | null;
  /** A concept the reader marks missed (its amber dot), for the crop's words (R1-178 M2). */
  missed: (slug: string) => boolean;
  /** "Show my ink" is on. */
  shown: boolean;
  show: (on: boolean) => void;
}

/** My marks reads her ink here: it is drawn beside the note and over it, under the reader's provider. Null with the pen off. */
export const InkMarksContext = createContext<InkMarks | null>(null);
export const useInkMarksHere = (): InkMarks | null => useContext(InkMarksContext);

const unsubscribed = () => () => {};
const NONE: ReadonlySet<string> = new Set();
const noop = () => {};

/**
 * The blocks with her ink now, as one string: the ink the reader loaded, the ink waiting on the device and this visit's
 * strokes (the pen's store, read outside React). Read with `useSyncExternalStore`, so a stroke draws the reader again
 * only when it puts ink on a block that had none (or the last of a block's ink goes), never at each lift (R1-167 M2).
 */
function useSpotsKey(source: NoteInkSource | null): string {
  const saved = source?.lines ?? null;
  const pen = source?.pen;
  const subscribe = useCallback(
    (changed: () => void) => {
      if (!pen) return unsubscribed();
      const a = pen.store.subscribe(changed);
      const b = pen.refused.subscribe(changed);
      return () => {
        a();
        b();
      };
    },
    [pen],
  );
  const last = useRef<{ saved: readonly InkLine[] | null; steps: PenSteps; refused: ReadonlySet<string>; key: string } | null>(null);
  const snapshot = () => {
    const steps = pen?.store.get() ?? NO_STEPS;
    const refused = pen?.refused.get() ?? NONE;
    const was = last.current;
    if (was && was.saved === saved && was.steps === steps && was.refused === refused) return was.key;
    const key = spotsKey(inkSpots(pen ? shownLines(saved, steps, refused) : saved));
    last.current = { saved, steps, refused, key };
    return key;
  };
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** Each block's first line, for where ink on a block the note no longer has now stands. */
function placesOf(lines: readonly InkLine[] | null): Map<string, InkLine> {
  const out = new Map<string, InkLine>();
  for (const l of lines ?? []) if (!out.has(l.block)) out.set(l.block, l);
  return out;
}

/** What the reader prints around a paragraph's words (R1-178 M2): the book's short label and how concept links look. */
export interface PageMarks {
  book: string;
  look: ((slug: string) => LinkLook | null) | null;
}

/**
 * My marks' ink (R1-170) for the reader: the rows (the door counts them: "My marks (5)") and what My marks needs to
 * draw them. `every`: every block of the note on screen.
 */
function useInkMarksOn(source: NoteInkSource | null, blocks: readonly Block[], sections: readonly Section[], every: readonly Block[], page: PageMarks): InkMarks | null {
  const key = useSpotsKey(source);
  const everyIds = useMemo(() => new Set(every.map((b) => b.id)), [every]);
  const saved = source?.lines ?? null;
  const places = useMemo(() => placesOf(saved), [saved]);
  const rows = useMemo(() => inkRows(spotsOf(key), blocks, sections, everyIds, places), [key, blocks, sections, everyIds, places]);
  const ratios = useMemo(() => pictureRatios(every), [every]);
  const byId = useMemo(() => new Map(every.map((b) => [b.id, b] as const)), [every]);
  const merge = useCallback((marks: readonly MarkRow[]) => withInk(marks, rows, blocks, sections), [rows, blocks, sections]);
  const { book, look } = page;
  const pageRef = useCallback((b: Block) => pageLabel(book, b.page), [book]);
  const missed = useCallback((slug: string) => look?.(slug) === 'missed', [look]);
  const off = !!source?.off;
  const show = source?.show ?? noop;
  return useMemo(() => (source ? { rows, merge, source, ratios, blocks: byId, pageRef, missed, shown: !off, show } : null), [source, rows, merge, ratios, byId, pageRef, missed, off, show]);
}

const useInkMarksOff = (_source: NoteInkSource | null, _blocks: readonly Block[], _sections: readonly Section[], _every: readonly Block[], _page: PageMarks): InkMarks | null => null;

export const useInkMarks: (source: NoteInkSource | null, blocks: readonly Block[], sections: readonly Section[], every: readonly Block[], page: PageMarks) => InkMarks | null = PEN_ON ? useInkMarksOn : useInkMarksOff;
