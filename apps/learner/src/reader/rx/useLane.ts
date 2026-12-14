import { createContext, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Platform } from 'react-native';
import { boxOf, topOf, type ViewNode } from '../useReaderActions';
import { laneNumbers, sameNumbers, type LaneNumber } from './lane';

/** Where a mark's words begin: the anchor `RxMarkStart` leaves in the line, in front of them. */
export interface LaneStart {
  n: number;
  on: boolean;
  node: RefObject<ViewNode | null>;
}

/** A block's lane: the marks whose words begin in it say so here, and take it back when they go. */
export interface Lane {
  set(n: number, start: LaneStart | null): void;
}

export const RxLaneContext = createContext<Lane | null>(null);

const WEB = Platform.OS === 'web';
/**
 * The middle of the line's words, in the window, from the anchor's measured box (`RxMarkStart`): on the web the anchor
 * is as tall as the words of its line; in the apps it is a 1 px mark on their baseline.
 */
export const lineMiddle = (box: { top: number; height: number }): number => (WEB ? box.top + box.height / 2 : box.top - 5);

const NONE: readonly LaneNumber[] = [];

/**
 * One block's numbers beside the note (`lane.ts`): each mark that begins in the block leaves an anchor in its line, and
 * the block measures them against its own top, so a number is drawn level with the first marked line. `measure` again
 * whenever the block is laid out (its words may wrap anew). `size`: how tall a number is drawn here.
 */
export function useLane(block: RefObject<ViewNode | null>, size: number): { lane: Lane; numbers: readonly LaneNumber[]; measure: () => void } {
  const starts = useRef(new Map<number, LaneStart>());
  const [numbers, setNumbers] = useState(NONE);
  const turn = useRef(0);
  const frame = useRef<number | null>(null);

  const measure = useCallback(() => {
    const mine = ++turn.current;
    const list = [...starts.current.values()];
    if (list.length === 0) return setNumbers((was) => (was.length === 0 ? was : NONE));
    void Promise.all([topOf(block), Promise.all(list.map((s) => boxOf(s.node)))]).then(([top, boxes]) => {
      if (mine !== turn.current || top === null) return;
      const next = laneNumbers(
        list.flatMap((s, i) => (boxes[i] ? [{ n: s.n, on: s.on, mid: lineMiddle(boxes[i]) - top }] : [])),
        size,
      );
      setNumbers((was) => (sameNumbers(was, next) ? was : next));
    });
  }, [block, size]);

  const latest = useRef(measure);
  latest.current = measure;
  useEffect(() => measure(), [measure]);
  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      turn.current++;
    },
    [],
  );

  const lane = useMemo<Lane>(
    () => ({
      set(n, start) {
        if (start) starts.current.set(n, start);
        else starts.current.delete(n);
        // Several marks come and go in one render: they are measured together, once the line is laid out.
        if (frame.current !== null) return;
        frame.current = requestAnimationFrame(() => {
          frame.current = null;
          latest.current();
        });
      },
    }),
    [],
  );
  return { lane, numbers, measure };
}
