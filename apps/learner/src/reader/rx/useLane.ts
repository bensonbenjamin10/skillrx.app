import { createContext, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { topOf, type ViewNode } from '../useReaderActions';
import { laneNumbers, sameNumbers, type LaneNumber } from './lane';

/** The first line of a mark's words, in the window. */
export interface LineBox {
  top: number;
  height: number;
}

/** Where a mark's words begin. `box`: its first line now; null while it is not laid out. */
export interface LaneStart {
  n: number;
  /** The words it begins with (`markWords`). */
  words: string;
  box: () => Promise<LineBox | null>;
}

/** A block's lane: the marks whose words begin in it say so here, and take it back when they go. */
export interface Lane {
  set(n: number, start: LaneStart | null): void;
  /** A text of the block was laid out anew: its lines may have moved. */
  again(): void;
}

export const RxLaneContext = createContext<Lane | null>(null);

/** The middle of a mark's first line, in the window. */
export const lineMiddle = (box: LineBox): number => box.top + box.height / 2;

/** Rx brings a mark to the reading line by a point this far above the middle of its first line (where its number's top edge stood when it was drawn in the line). */
export const ABOVE = 9;

const NONE: readonly LaneNumber[] = [];

/**
 * One block's numbers beside the note (`lane.ts`): each mark that begins in the block says where its first line is
 * (the web: `RxMarkStart`, an anchor in the line; the apps: `useMarkLines`, from the text's own layout), and the block
 * measures them against its own top, so a number is drawn level with the first marked line. `measure` again whenever
 * the block is laid out (its words may wrap anew). `size`: how tall a number is drawn here; `from`: nothing is drawn
 * above this.
 */
export function useLane(block: RefObject<ViewNode | null>, size: number, from: number): { lane: Lane; numbers: readonly LaneNumber[]; measure: () => void } {
  const starts = useRef(new Map<number, LaneStart>());
  const [numbers, setNumbers] = useState(NONE);
  const turn = useRef(0);
  const frame = useRef<number | null>(null);

  const measure = useCallback(() => {
    const mine = ++turn.current;
    const list = [...starts.current.values()];
    if (list.length === 0) return setNumbers((was) => (was.length === 0 ? was : NONE));
    void Promise.all([topOf(block), Promise.all(list.map((s) => s.box()))]).then(([top, boxes]) => {
      if (mine !== turn.current || top === null) return;
      const next = laneNumbers(
        list.flatMap((s, i) => (boxes[i] ? [{ n: s.n, words: s.words, mid: lineMiddle(boxes[i]) - top }] : [])),
        size,
        from,
      );
      setNumbers((was) => (sameNumbers(was, next) ? was : next));
    });
  }, [block, size, from]);

  const latest = useRef(measure);
  latest.current = measure;
  useEffect(() => measure(), [measure]);
  // Gone: a measure still out is dropped, and a mark that takes its leave after this asks for nothing.
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      turn.current++;
    };
  }, []);

  const lane = useMemo<Lane>(() => {
    // Several marks come and go in one render: they are measured together, once the line is laid out.
    const again = () => {
      if (gone.current || frame.current !== null) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        latest.current();
      });
    };
    return {
      set(n, start) {
        if (start) starts.current.set(n, start);
        else starts.current.delete(n);
        again();
      },
      again,
    };
  }, []);
  return { lane, numbers, measure };
}
