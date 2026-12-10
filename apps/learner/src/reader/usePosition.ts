import type { ReadingPosition } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Scroller } from '@skillrx/ui';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useSession } from '../session/context';

const SAVE_AFTER_MS = 1500;
/** A block counts as "where the doctor is" once its top passes this far below the top of the note. */
const READ_LINE = 96;

/**
 * Where the doctor is in the note. Tracks the block at the top of the screen as they scroll, saves it (debounced, and
 * when the reader closes) with the time it was seen, and on open scrolls back to the place the server holds, which
 * may have been saved on another device. Nothing is saved until that place is restored, so opening a note never
 * overwrites it with the top.
 */
export function usePosition(slug: string, blockIds: readonly string[], saved: ReadingPosition | null) {
  const { client } = useSession();
  const scrollRef = useRef<Scroller | null>(null);
  const offsets = useRef(new Map<string, number>());
  const base = useRef(0);
  const target = useRef(saved && blockIds.includes(saved.blockId) ? saved.blockId : null);
  const restored = useRef(target.current === null);
  const pending = useRef<{ blockId: string; at: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [current, setCurrent] = useState(target.current ?? blockIds[0] ?? null);

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const p = pending.current;
    pending.current = null;
    // A failed save is dropped: the next scroll saves again, and the server keeps the newest place any device sent.
    if (p) void client.learning.putPosition({ slug }, p).catch(() => undefined);
  }, [client, slug]);

  useEffect(() => () => flush(), [flush]);

  const restore = useCallback(() => {
    const id = target.current;
    if (restored.current || !id) return;
    const y = offsets.current.get(id);
    if (y === undefined) return;
    restored.current = true;
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: Math.max(0, base.current + y - 12), animated: false }));
  }, []);

  /** Where the column of blocks starts inside the scroll content (after the title and the warm-up). */
  const onBlocksLayout = useCallback((y: number) => {
    base.current = y;
    restore();
  }, [restore]);

  const onBlockLayout = useCallback((id: string, y: number) => {
    offsets.current.set(id, y);
    if (id === target.current) restore();
  }, [restore]);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!restored.current) return;
      const line = e.nativeEvent.contentOffset.y + READ_LINE - base.current;
      let at = blockIds[0];
      for (const id of blockIds) {
        const y = offsets.current.get(id);
        if (y !== undefined && y <= line) at = id;
      }
      if (!at || at === current) return;
      setCurrent(at);
      pending.current = { blockId: at, at: new Date().toISOString() };
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, SAVE_AFTER_MS);
    },
    [blockIds, current, flush],
  );

  /** Scrolls to a block (a section in the list, "Show me the pearl"). */
  const scrollTo = useCallback((id: string) => {
    const y = offsets.current.get(id);
    if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, base.current + y - 12), animated: true });
  }, []);

  return { scrollRef, current, onScroll, onBlockLayout, onBlocksLayout, scrollTo };
}
