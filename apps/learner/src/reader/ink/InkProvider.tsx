import { useReaderLayout } from '@skillrx/ui';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { InkContext, type NoteInk } from './InkContext';
import { announce, moveFocusTo } from './focus';
import { useEraserSees, usePenLines } from './pen/usePenLines';
import { foldMargin, marginInPlace } from './margin';
import { tabAtPoint } from './pen/measure';
import { createRegistry } from './registry';
import { MarginNoteOpen, type OpenedMargin } from './MarginNoteOpen';
import { focusAfterSettle, shownPlan, type InkSize } from './plan';
import { SETTLED_WORDS, type InkSettle } from './settle';
import { takeSizes } from './sizes';
import { useInkHere } from './useInkHere';
import { useMarginDelete } from './useMarginDelete';
import type { NoteInkSource } from './useNoteInk';

/** How long after the cards change focus moves (the reloaded cards are drawn by then). */
const FOCUS_AFTER_MS = 150;
/** How long after a margin note's card or sheet closes focus goes back to its tab (the card has faded by then, L9). */
const FOCUS_BACK_MS = 350;

/**
 * Plans her ink for the screen the note is read on (inside the reader's screen, so the column's width is the one the
 * blocks are drawn at) and gives it to the note's blocks. After Delete or Keep it, focus goes to a card on the same or
 * the next block, else the section's heading (N3), and a screen reader hears "Ink deleted" or "Ink kept" (L4).
 */
export function InkProvider({ source, children }: { source: NoteInkSource; children: ReactNode }) {
  const here = useInkHere();
  const [sizes, setSizes] = useState<ReadonlyMap<string, InkSize>>(() => new Map());
  // Ink layers measured again (R1-175): those on screen at once, the rest a frame later, so she sees hers first.
  const held = useRef(sizes);
  const waiting = useRef(new Map<string, InkSize>());
  const frame = useRef<number | null>(null);
  const nearRef = useRef(source.near);
  nearRef.current = source.near;
  const measure = useCallback((block: string, s: InkSize) => {
    const take = (measured: ReadonlyMap<string, InkSize>, near?: (b: string) => boolean) => {
      const r = takeSizes(held.current, measured, near);
      if (r.sizes !== held.current) setSizes((held.current = r.sizes));
      return r.rest;
    };
    waiting.current.delete(block);
    const rest = take(new Map([[block, s]]), nearRef.current);
    for (const [b, x] of rest) waiting.current.set(b, x);
    if (!waiting.current.size || frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const all = waiting.current;
      waiting.current = new Map();
      take(all);
    });
  }, []);
  useEffect(() => () => void (frame.current !== null && cancelAnimationFrame(frame.current)), []);
  const { blocks, every, stale, settle: send, origins, rows, targets, pen } = source;
  // With the pen, this session's strokes join her saved ink here, so a stroke redraws the ink and not the reader (M2).
  const lines = usePenLines(source.lines, pen);
  // "Show my ink" off (R1-170): none of her ink on the note, cards included; a pen touching the note turns it on again.
  const off = !!source.off;
  const plan = useMemo(() => shownPlan(lines ? { lines, blocks, every, here, sizes, stale } : null, off), [lines, off, blocks, every, here, sizes, stale]);
  useEraserSees(plan, pen);
  const latest = useRef(plan);
  latest.current = plan;
  // Margin notes standing in place now (R1-174): the eraser and the lasso meet these, never a folded one, except the
  // block opened with "Edit with the pen", whose notes stand in place while the tools are out (review M1).
  const layout = useReaderLayout();
  const fold = layout.layoutClass === 'phone';
  const { marginLeft, marginRight, contentWidth } = layout;
  const room = useMemo(() => ({ left: marginLeft, right: marginRight }), [marginLeft, marginRight]);
  const [tabs] = useState(() => createRegistry<unknown>());
  const [opened, setOpened] = useState<OpenedMargin | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const toolsOut = !!pen?.mode.open;
  useEffect(() => {
    if (!toolsOut) setEditing(null);
  }, [toolsOut]);
  const shownEditing = toolsOut ? editing : null;
  useEffect(() => {
    if (pen?.margin) pen.margin.inPlace.current = marginInPlace(plan.margin, room, contentWidth, fold, shownEditing);
  }, [plan, pen, room, contentWidth, fold, shownEditing]);
  // An open note that no longer folds (she turned the tablet) closes, so it never comes back unasked (review L10).
  useEffect(() => {
    if (opened && !foldMargin(plan.margin.get(opened.block) ?? [], room, contentWidth, fold).folded.length) setOpened(null);
  }, [opened, plan, room, contentWidth, fold]);
  const openMargin = useCallback((block: string, view: unknown) => {
    const tab = view as { measureInWindow?: (ok: (x: number, y: number, width: number, height: number) => void) => void } | null;
    if (!tab?.measureInWindow) return setOpened({ block, at: null });
    tab.measureInWindow((x, y, width, height) => setOpened({ block, at: { x, y, width, height } }));
  }, []);
  const openedNow = useRef(opened);
  openedNow.current = opened;
  // Closed: focus goes back to the tab it was opened from (review L9).
  const closeMargin = useCallback(() => {
    const was = openedNow.current?.block;
    setOpened(null);
    if (was) setTimeout(() => moveFocusTo(tabs.get(was)), FOCUS_BACK_MS);
  }, [tabs]);
  // "Edit with the pen" (a tablet): the card closes, the tools open, and the note stands in place to be erased or lassoed.
  const edit = useMemo(
    () => (pen && pen.device === 'tablet' ? () => {
      const was = openedNow.current?.block;
      setOpened(null);
      if (was) setEditing(was);
      pen.act({ kind: 'penTouched' });
    } : undefined),
    [pen],
  );
  // Delete on the open note's card or sheet (R1-177): the note goes, the card closes, the reader's line offers Undo.
  // Its tab is gone with it, so focus does not go back there (review L2): from the keyboard it goes to the line's Undo,
  // otherwise to where a card's Delete sends it (a card on the same or the next block, else the section's heading).
  const erase = useMarginDelete(source);
  const remove = useMemo(
    () => (erase ? (lines: Parameters<typeof erase>[0], byKeys: boolean) => {
      const was = openedNow.current?.block;
      erase(lines, byKeys);
      setOpened(null);
      if (!was || byKeys) return;
      setTimeout(() => {
        const to = focusAfterSettle(latest.current, blocks, was);
        moveFocusTo(to ? targets.get(to) : null);
      }, FOCUS_BACK_MS);
    } : undefined),
    [erase, blocks, targets],
  );
  // With the tools out, a pen tap on a tab opens its note instead of leaving a dot in the margin (review L2).
  const margin = pen?.margin;
  useEffect(() => {
    if (!margin) return;
    margin.tabAt.current = (at, surface) =>
      tabAtPoint(at, surface, [...latest.current.margin.keys()], tabs).then((hit) => {
        if (hit) openMargin(hit.block, hit.view);
        return !!hit;
      });
    return () => void (margin.tabAt.current = null);
  }, [margin, tabs, openMargin]);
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
    () => ({ plan, sizes, measure, settle, origins, targets, rows, pen, openMargin, opened: opened?.block ?? null, editing: shownEditing, tabs }),
    [plan, sizes, measure, settle, origins, targets, rows, pen, openMargin, opened, shownEditing, tabs],
  );
  // The pen's surface is not here but round the whole of the note's scroll content (`ReaderScreen`'s `surface`, H2).
  return (
    <InkContext.Provider value={value}>
      {children}
      <MarginNoteOpen opened={opened} margin={plan.margin} blocks={blocks} onEdit={edit} onDelete={remove} onOpen={setOpened} onClose={closeMargin} />
    </InkContext.Provider>
  );
}
