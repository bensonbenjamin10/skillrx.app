import { createContext } from 'react';
import type { PartAnchor } from '../../rx/anchor';
import type { TextLine } from './words';

/**
 * The note's text parts as the lasso finds them (R1-169): each `Text` that holds a part Ask Rx can be asked about
 * registers here while it is mounted, with its lines as last laid out. Given only round the pen's surface in the apps
 * (`PenSurface.native.tsx`); null elsewhere, so nothing registers with the pen off or on the web.
 */
export interface LassoText {
  anchor: PartAnchor;
  /** The part's stored text (its runs joined). */
  text: string;
  /** The `Text` view now (it may change, when Rx's numbers take its ref). */
  view: () => unknown;
  lines: () => readonly TextLine[];
}

export interface LassoTexts {
  set: (key: string, t: LassoText) => void;
  /** Takes away only its own entry, so a part drawn again keeps its place. */
  drop: (key: string, t: LassoText) => void;
  all: () => readonly LassoText[];
}

export function createLassoTexts(): LassoTexts {
  const m = new Map<string, LassoText>();
  return {
    set: (key, t) => void m.set(key, t),
    drop: (key, t) => void (m.get(key) === t && m.delete(key)),
    all: () => [...m.values()],
  };
}

export const LassoTextsContext = createContext<LassoTexts | null>(null);
