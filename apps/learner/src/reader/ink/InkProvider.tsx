import { useReaderLayout } from '@skillrx/ui';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { InkContext, type NoteInk } from './InkContext';
import { announce, moveFocusTo } from './focus';
import { useEraserSees, usePenLines } from './pen/usePenLines';
import { marginInPlace } from './margin';
import { MarginNoteOpen, type OpenedMargin } from './MarginNoteOpen';
import { focusAfterSettle, shownPlan, type InkSize } from './plan';
import { SETTLED_WORDS, type InkSettle } from './settle';
import { useInkHere } from './useInkHere';
import type { NoteInkSource } from './useNoteInk';

/** How long after the cards change focus moves (the reloaded cards are drawn by then). */
const FOCUS_AFTER_MS = 150;

/**
 * Plans her ink for the screen the note is read on (inside the reader's screen, so the column's width is the one the
 * blocks are drawn at) and gives it to the note's blocks. After Delete or Keep it, focus goes to a card on the same or
 * the next block, else the section's heading (N3), and a screen reader hears "Ink deleted" or "Ink kept" (L4).
 */
export function InkProvider({ source, children }: { source: NoteInkSource; children: ReactNode }) {
  const here = useInkHere();
  const [sizes, setSizes] = useState<ReadonlyMap<string, InkSize>>(() => new Map());
  const measure = useCallback((block: string, s: InkSize) => {
    setSizes((m) => {
      const was = m.get(block);
      return was && was.width === s.width && was.height === s.height ? m : new Map(m).set(block, s);
    });
  }, []);
  const { blocks, every, stale, settle: send, origins, rows, targets, pen } = source;
  // With the pen, this session's strokes join her saved ink here, so a stroke redraws the ink and not the reader (M2).
  const lines = usePenLines(source.lines, pen);
  // "Show my ink" off (R1-170): none of her ink on the note, cards included; a pen touching the note turns it on again.
  const off = !!source.off;
  const plan = useMemo(() => shownPlan(lines ? { lines, blocks, every, here, sizes, stale } : null, off), [lines, off, blocks, every, here, sizes, stale]);
  useEraserSees(plan, pen);
  // Margin notes standing in place now (R1-174): the eraser and the lasso meet these, never a folded one.
  const layout = useReaderLayout();
  const fold = layout.layoutClass === 'phone';
  useEffect(() => {
    if (pen?.margin) pen.margin.inPlace.current = marginInPlace(plan.margin, { left: layout.marginLeft, right: layout.marginRight }, layout.contentWidth, fold);
  }, [plan, pen, layout.marginLeft, layout.marginRight, layout.contentWidth, fold]);
  const [opened, setOpened] = useState<OpenedMargin | null>(null);
  const openMargin = useCallback((block: string, view: unknown) => {
    const tab = view as { measureInWindow?: (ok: (x: number, y: number, width: number, height: number) => void) => void } | null;
    if (!tab?.measureInWindow) return setOpened({ block, at: null });
    tab.measureInWindow((x, y, width, height) => setOpened({ block, at: { x, y, width, height } }));
  }, []);
  const latest = useRef(plan);
  latest.current = plan;
  const settled = useRef<{ from: string; how: InkSettle } | null>(null);
  const [tick, setTick] = useState(0);
  const settle = useCallback(
    async (from: string, ids: readonly string[], how: InkSettle) => {
      const r = await send(ids, how);
      // Only what was done is announced: a Keep it waiting to sync is not "Ink kept" yet (review M4).
      if (r === 'done') {
        settled.current = { from, how };
        setTick((n) => n + 1);
      }
      return r;
    },
    [send],
  );
  useEffect(() => {
    if (!tick) return;
    const t = setTimeout(() => {
      const done = settled.current;
      settled.current = null;
      if (!done) return;
      const to = focusAfterSettle(latest.current, blocks, done.from);
      moveFocusTo(to ? targets.get(to) : null);
      announce(SETTLED_WORDS[done.how]);
    }, FOCUS_AFTER_MS);
    return () => clearTimeout(t);
  }, [tick, blocks, targets]);
  const value = useMemo<NoteInk>(
    () => ({ plan, sizes, measure, settle, origins, targets, rows, pen, openMargin, opened: opened?.block ?? null }),
    [plan, sizes, measure, settle, origins, targets, rows, pen, openMargin, opened],
  );
  // The pen's surface is not here but round the whole of the note's scroll content (`ReaderScreen`'s `surface`, H2).
  return (
    <InkContext.Provider value={value}>
      {children}
      <MarginNoteOpen opened={opened} margin={plan.margin} blocks={blocks} pen={pen} onOpen={setOpened} onClose={() => setOpened(null)} />
    </InkContext.Provider>
  );
}
