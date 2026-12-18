import type { InkPoint } from '@skillrx/contracts';
import type { InkTool } from './stroke';

/** The stroke under the pen now, in window px, and where a hovering pen will land: what `LiveInk` paints. */
export interface LiveState {
  stroke: { tool: InkTool | 'eraser' | 'lasso'; colour: string; points: readonly InkPoint[]; n: number } | null;
  hover: InkPoint | null;
}

/**
 * Between the input adapter (which hears the pen) and the painter over the note (which draws it). Kept out of React
 * state: the pen sends about 360 points a second, and only the painter needs each one.
 */
export interface PenLive {
  get: () => LiveState;
  start: (tool: InkTool | 'eraser' | 'lasso', colour: string, points: readonly InkPoint[]) => void;
  add: (p: InkPoint) => void;
  end: () => void;
  hoverAt: (p: InkPoint | null) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createPenLive(): PenLive {
  let state: LiveState = { stroke: null, hover: null };
  let drawing: InkPoint[] = [];
  const listeners = new Set<() => void>();
  const set = (next: LiveState) => {
    state = next;
    for (const l of [...listeners]) l();
  };
  return {
    get: () => state,
    start: (tool, colour, points) => {
      drawing = [...points];
      set({ stroke: { tool, colour, points: drawing, n: drawing.length }, hover: null });
    },
    // One array per stroke, grown in place (a copy per point would be quadratic); `n` tells the painter it grew.
    add: (p) => {
      if (!state.stroke) return;
      drawing.push(p);
      set({ ...state, stroke: { ...state.stroke, n: drawing.length } });
    },
    end: () => set({ ...state, stroke: null }),
    hoverAt: (p) => (p !== state.hover ? set({ ...state, hover: p }) : undefined),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
