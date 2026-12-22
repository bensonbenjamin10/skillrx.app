import type { ReadingPosition } from '@skillrx/contracts';
import { useWindowShape, type ReaderScroll, type Scroller } from '@skillrx/ui';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { isMeterLimit } from '../meter/model';
import { useSession } from '../session/context';
import { anchorAtTop, anchoredY, anchorOfBlock, nearView, type PlaceAnchor } from './anchor';
import { endsHold, holdOnShape, isHerScroll, rememberOffset } from './hold';
import { blockAtLine, blockTop, endInView, firstBlockInView, markLine, playerOffset, restoreOffset, revealOffset, wholeOffset } from './position';

const SAVE_AFTER_MS = 1500;
/** The note shows anyway if its place cannot be put back by then (its block is past the limit's cut, say). */
const PLACE_WITHIN_MS = 800;
/** How long her place is held after the panel opens or closes (the column re-wraps). */
const HOLD_PANEL_MS = 1200;
/** How long her place is held after the window turns or is resized (R1-175). */
const HOLD_WINDOW_MS = 2000;

/**
 * Where the doctor is in the note. On open it scrolls back to the place the server holds (which may have been saved on
 * another device), putting that block on the same reading line that later decides where the doctor is, and puts it
 * back again as fonts and the blocks above it settle, until the doctor scrolls. From the doctor's first scroll it
 * tracks the block on that line and saves it (debounced, and at once when the reader closes or the app or tab goes
 * to the background). Opening a note never saves anything: only the doctor moving does. `saved` may instead be the
 * block a recall card opened the note at ("Open in note"): then `holdUntilPast` is the doctor's own stored place, and
 * nothing is saved while they read at or before it (looking up a card must not move their reading place back); once
 * they scroll past it, saving goes on as usual. Finishing the note still saves its end. `headOf`: the heading straight
 * over the saved block, which is then what stands on the line (she opens on the section's name, not under it); the place
 * stays the saved block while that heading is on the line, so opening a note never moves it back.
 */
export function usePosition(
  slug: string,
  blockIds: readonly string[],
  saved: Pick<ReadingPosition, 'blockId'> | null,
  savedFurthest: string | null,
  onLimit: () => void,
  holdUntilPast: string | null = null,
  headOf: string | null = null,
) {
  const { client } = useSession();
  /** The furthest block the server holds as reached (never moves back): the meter's limit opens reading up to it. */
  const [furthest, setFurthest] = useState(savedFurthest);
  const limited = useRef(onLimit);
  limited.current = onLimit;
  const scrollRef = useRef<Scroller | null>(null);
  const heights = useRef(new Map<string, number>());
  /** Where the column of blocks starts in the scroll content (the title, trust line and warm-up above it). */
  const base = useRef<number | null>(null);
  const target = useRef(saved && blockIds.includes(saved.blockId) ? saved.blockId : null);
  /** The doctor has scrolled or jumped since the note opened: the restore stops and saving starts (`setMoved`). */
  const moved = useRef(false);
  /**
   * The offsets the reader itself last scrolled to, newest last (`hold.ts`): a scroll event at none of them is the
   * doctor's. More than one, because an event for an earlier one can arrive after a later one was made (review M1).
   */
  const recent = useRef<number[]>([]);
  /** The column's width as last committed (`columnWidth`): a hold re-scales a block only when it changed (review M2). */
  const width = useRef<number | null>(null);
  const frame = useRef<number | null>(null);
  const pending = useRef<{ blockId: string; at: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [current, setCurrent] = useState(target.current ?? blockIds[0] ?? null);
  /**
   * The note is at its opening place (re-walk N3): false from the first paint until the first restore has scrolled to
   * the saved, `?at=` or listen place, so the top of the note never flashes before it. Every way of opening at a place
   * passes here; with none, or once the doctor moves, it is true.
   */
  const [placed, setPlaced] = useState(target.current === null);
  /** Where the note was put as it opened at her place, until she moves: "You stopped here" stands over it. */
  const [stoppedAt, setStoppedAt] = useState<number | null>(null);
  /** She has scrolled or jumped: the bar names the section she is in. */
  const [reading, setReading] = useState(false);
  const setMoved = useCallback(() => {
    if (moved.current) return;
    moved.current = true;
    setReading(true);
    setStoppedAt(null);
  }, []);
  /** The scroll offset now (the doctor's last scroll, or where the reader last put it). */
  const y = useRef(0);
  /** The scroll view's visible height, from its last scroll (0 until the doctor scrolls). */
  const view = useRef(0);
  /**
   * Her place held on the screen while the column reflows (a panel opening or closing moves the column and
   * re-wraps its lines, review M4; the window turned or resized, R1-175): a block and how far the view's top is into it
   * (`anchor.ts`), and until when to hold it.
   */
  const anchor = useRef<(PlaceAnchor & { until: number; applied: boolean }) | null>(null);
  const anchorFrame = useRef<number | null>(null);
  /** Opened at a recall card: blocks up to this index are not saved (the doctor's stored place is further on). */
  const hold = useRef(holdUntilPast ? blockIds.indexOf(holdUntilPast) : -1);
  /** Whether `blockId` may be saved as the place now: past any hold, which then ends. */
  const savable = useCallback((blockId: string) => {
    if (hold.current < 0) return true;
    if (blockIds.indexOf(blockId) <= hold.current) return false;
    hold.current = -1;
    return true;
  }, [blockIds]);

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const p = pending.current;
    pending.current = null;
    // `sentAt` lets the server put this device's clock on its own. A failed save is dropped: the next scroll saves
    // again, and the server keeps the newest place any device sent. A save past the meter's limit is not a failure
    // to retry: free time is used up, and the reader says so.
    if (p)
      void client.learning
        .putPosition({ slug }, { ...p, sentAt: new Date().toISOString() })
        .then((r) => setFurthest(r.furthestBlockId))
        .catch((e: unknown) => isMeterLimit(e) && limited.current());
  }, [client, slug]);

  /**
   * Saves `blockId` as the place now, and waits for the server (Finish saves the note's last block first: the server
   * finishes a topic only for a doctor whose place is at its end). Drops any debounced save of an earlier block.
   */
  const saveAt = useCallback(
    async (blockId: string): Promise<void> => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      pending.current = null;
      const now = new Date().toISOString();
      const r = await client.learning.putPosition({ slug }, { blockId, at: now, sentAt: now }).catch((e: unknown) => {
        // Kept for the next save, or for leaving the note.
        if (!isMeterLimit(e)) pending.current ??= { blockId, at: now };
        throw e;
      });
      setFurthest(r.furthestBlockId);
    },
    [client, slug],
  );

  const here = useRef<string | null>(null);
  /** Saves the block on the reading line now and waits (before the limit applies, so the server holds it). */
  const saveHere = useCallback(async () => {
    if (!moved.current || !here.current || !savable(here.current)) return;
    await saveAt(here.current).catch(() => undefined);
  }, [saveAt, savable]);

  /** Puts the saved block back on the reading line, once the column's start and every block above it are measured. */
  const restore = useCallback(() => {
    if (moved.current || !target.current || base.current === null) return;
    if (blockTop(blockIds, heights.current, target.current) === undefined) return;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    // On the next frame, with whatever layout has settled by then.
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const top = target.current ? blockTop(blockIds, heights.current, headOf ?? target.current) : undefined;
      if (moved.current || base.current === null || top === undefined) return;
      const to = restoreOffset(base.current, top);
      recent.current = rememberOffset(recent.current, to);
      y.current = to;
      scrollRef.current?.scrollTo({ y: to, animated: false });
      setStoppedAt(to > 0 ? to : null);
      setPlaced(true);
    });
  }, [blockIds, headOf]);

  /** Puts the held block back where it was on screen, with whatever layout has settled by the next frame. */
  const reanchor = useCallback(() => {
    const a = anchor.current;
    if (!a) return;
    if (Date.now() > a.until) {
      anchor.current = null;
      return;
    }
    if (anchorFrame.current !== null) cancelAnimationFrame(anchorFrame.current);
    anchorFrame.current = requestAnimationFrame(() => {
      anchorFrame.current = null;
      const to = base.current === null ? undefined : anchoredY(a, blockIds, heights.current, base.current, width.current);
      if (anchor.current !== a || to === undefined) return;
      a.applied = true;
      recent.current = rememberOffset(recent.current, to);
      y.current = to;
      scrollRef.current?.scrollTo({ y: to, animated: false });
    });
  }, [blockIds]);

  /**
   * Holds block `id` where it is on the screen through the reflow that is about to happen (call it before opening or
   * closing the side panel), so the doctor's line does not jump: the question they answered stays in view, in place.
   */
  const keepInView = useCallback((id: string, itself = false) => {
    const a = base.current === null ? null : anchorOfBlock(blockIds, heights.current, base.current, y.current, id, width.current);
    if (!a) return;
    // The saved place is not put back over it: the doctor is working here now.
    target.current = null;
    setStoppedAt(null);
    anchor.current = { ...a, itself, until: Date.now() + HOLD_PANEL_MS, applied: false };
  }, [blockIds]);

  /**
   * The window turned or was resized (R1-175): the words at the top of the view are held there while the note is laid
   * out again (the trust line comes into the note or leaves it, a re-wrapped column), from the place before the change,
   * so the page does not jump. Taken in a layout effect, before any block reports its new height. A hold already running
   * (a browser window dragged wider) keeps its place and runs on. Before she has moved, the opening place is put back
   * as the blocks settle instead (`restore`).
   */
  const shape = useWindowShape();
  const shapeWas = useRef(shape);
  useLayoutEffect(() => {
    if (shapeWas.current === shape) return;
    shapeWas.current = shape;
    const now = Date.now();
    const held = anchor.current;
    const decision = holdOnShape(moved.current, target.current !== null, held, now);
    if (decision === 'restore') return;
    if (decision === 'extend' && held) {
      held.until = now + HOLD_WINDOW_MS;
      return;
    }
    const a = base.current === null ? null : anchorAtTop(blockIds, heights.current, base.current, y.current, width.current);
    anchor.current = a ? { ...a, until: now + HOLD_WINDOW_MS, applied: false } : null;
  }, [shape, blockIds]);

  /**
   * The column's width, from the caller's layout effect after this hook's own (so a hold taken on a window change records
   * the width before it, and the layouts that follow read the width after it).
   */
  const columnWidth = useCallback((w: number) => void (width.current = w), []);

  // Leaving saves at once: closing the reader, hiding or leaving the tab, sending the app to the background.
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const onHidden = () => document.visibilityState === 'hidden' && flush();
      window.addEventListener('pagehide', flush);
      document.addEventListener('visibilitychange', onHidden);
      return () => {
        window.removeEventListener('pagehide', flush);
        document.removeEventListener('visibilitychange', onHidden);
      };
    }
    const sub = AppState.addEventListener('change', (s) => s !== 'active' && flush());
    return () => sub.remove();
  }, [flush]);
  useEffect(() => () => flush(), [flush]);
  useEffect(() => () => void (frame.current !== null && cancelAnimationFrame(frame.current)), []);
  useEffect(() => () => void (anchorFrame.current !== null && cancelAnimationFrame(anchorFrame.current)), []);
  useEffect(() => {
    if (placed) return;
    const t = setTimeout(() => setPlaced(true), PLACE_WITHIN_MS);
    return () => clearTimeout(t);
  }, [placed]);

  // Web fonts can land after the first layout and reflow every block; put the place back once they have.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined' || !document.fonts) return;
    let live = true;
    void document.fonts.ready.then(() => live && restore());
    return () => {
      live = false;
    };
  }, [restore]);

  /** The height of everything above the column of blocks. */
  const onTopLayout = useCallback((height: number) => {
    base.current = height;
    restore();
    reanchor();
  }, [restore, reanchor]);

  const onBlockLayout = useCallback((id: string, height: number) => {
    heights.current.set(id, height);
    restore();
    reanchor();
  }, [restore, reanchor]);

  const onScroll = useCallback(
    (to: ReaderScroll): boolean => {
      const was = y.current;
      y.current = to.y;
      view.current = to.view;
      // The doctor scrolling while her place is held (after the reader put it back, or before: a turned window that
      // moved nothing): the hold ends there, so nothing later pulls her back to it.
      const hers = isHerScroll(to.y, recent.current, to.content, to.view);
      if (endsHold(anchor.current, to.y, was, hers)) anchor.current = null;
      if (!moved.current) {
        if (!hers) return false;
        setMoved();
        setPlaced(true);
      }
      const line = blockAtLine(blockIds, heights.current, base.current ?? 0, to.y);
      const at = headOf && line === headOf && saved ? saved.blockId : line;
      if (!at || at === current) return hers;
      setCurrent(at);
      if (!savable(at)) return hers;
      pending.current = { blockId: at, at: new Date().toISOString() };
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, SAVE_AFTER_MS);
      return hers;
    },
    [blockIds, current, flush, savable, setMoved, headOf, saved],
  );

  /**
   * Scrolls to a block (a section in the list, "Show me the pearl"): the doctor moving, so the restore stops.
   * `animated: false` steps there (Listen's line with reduced motion).
   */
  const scrollTo = useCallback((id: string, animated = true) => {
    const top = blockTop(blockIds, heights.current, id);
    if (top === undefined || base.current === null) return;
    setMoved();
    anchor.current = null;
    scrollRef.current?.scrollTo({ y: Math.max(0, base.current + top - 12), animated });
    setPlaced(true);
  }, [blockIds, setMoved]);

  /** Whether a block is on screen or within a screen of it now: her ink is drawn there first when the window changes. */
  const nearViewNow = useCallback((id: string, around?: number) => nearView(blockIds, heights.current, base.current ?? 0, y.current, view.current, id, around), [blockIds]);

  /** The first block whose top is in the reading area now (Listen's door). */
  const firstInView = useCallback(() => firstBlockInView(blockIds, heights.current, base.current ?? 0, y.current, view.current) ?? null, [blockIds]);

  /**
   * Scrolls so a point `contentY` below the top of the note's content (one of Rx's marks, measured on screen) sits a
   * quarter of the way down the view: the doctor moving, as a jump to a block is.
   */
  const scrollToY = useCallback((contentY: number) => {
    setMoved();
    anchor.current = null;
    scrollRef.current?.scrollTo({ y: Math.max(0, contentY - markLine(view.current)), animated: true });
  }, [setMoved]);

  /** The note's last words are in view (what stands under them can be read). */
  const atEnd = useCallback(() => base.current !== null && endInView(blockIds, heights.current, base.current, y.current, view.current), [blockIds]);

  /** How far the note is scrolled now (a link's "Back to where you were" returns to it). */
  const scrollY = useCallback(() => y.current, []);

  /** Moves the note by `dy` points, as the doctor would (a peek's sheet keeps its term in sight above it). */
  const scrollBy = useCallback((dy: number) => {
    setMoved();
    anchor.current = null;
    scrollRef.current?.scrollTo({ y: Math.max(0, y.current + dy), animated: true });
  }, [setMoved]);

  /**
   * Rx shows a whole thing (its ring's box, `contentY` below the top of the note's content): nothing moves when it is
   * already in view between the bar and the strip; otherwise its top comes under the bar (`wholeOffset`). The view is
   * measured now, not taken from its last layout: the strip that starts the walk has just made it shorter.
   */
  const showWhole = useCallback((contentY: number, height: number, lead: number) => {
    const show = (viewNow: number) => {
      const to = wholeOffset(y.current, viewNow, contentY, height, lead);
      if (to === null) return;
      setMoved();
      anchor.current = null;
      scrollRef.current?.scrollTo({ y: to, animated: true });
    };
    const scroller = scrollRef.current;
    if (!scroller?.measureInWindow) return show(view.current);
    scroller.measureInWindow((_x, _y, _width, h) => show(h > 0 ? (view.current = h) : view.current));
  }, [setMoved]);

  /**
   * A play link plays a video block (review U1): its player (`height`, the block's top) comes into view only when it is
   * not already wholly in view, and then with a little of the note above it, so the link's "Playing" chip is seen.
   */
  const showPlayer = useCallback((id: string, height: number) => {
    const top = blockTop(blockIds, heights.current, id);
    if (top === undefined || base.current === null) return;
    const to = playerOffset(y.current, view.current, base.current + top, height);
    if (to === null) return;
    setMoved();
    anchor.current = null;
    scrollRef.current?.scrollTo({ y: to, animated: true });
  }, [blockIds, setMoved]);

  /** The height of the view the note scrolls in, known before the first scroll. */
  const onViewHeight = useCallback((height: number) => void (view.current = height), []);

  /**
   * Brings a block's foot into view when it grew under the fold (a lesson step's result and its Next step; device test
   * 12 Dec), never past the block's own top. Nothing moves when the foot is already in view.
   */
  const revealEnd = useCallback((id: string, height: number) => {
    const top = blockTop(blockIds, heights.current, id);
    if (top === undefined || base.current === null) return;
    const to = revealOffset(y.current, view.current, base.current + top, height);
    if (to === null) return;
    setMoved();
    anchor.current = null;
    scrollRef.current?.scrollTo({ y: to, animated: true });
  }, [blockIds, setMoved]);

  here.current = current;
  return { scrollRef, current, reading, stoppedAt, placed, furthest, onScroll, onBlockLayout, onTopLayout, scrollTo, firstInView, scrollToY, scrollBy, scrollY, showWhole, showPlayer, onViewHeight, revealEnd, keepInView, columnWidth, atEnd, saveAt, saveHere, nearView: nearViewNow };
}
