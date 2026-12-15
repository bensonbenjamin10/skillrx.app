import { createContext, useContext } from 'react';
import type { InkPlan, InkSize } from './plan';
import type { InkOrigin, Registry } from './registry';
import type { InkSettle, SettleResult } from './settle';

/** The doctor's ink on the open note, planned for the screen it is read on (`InkProvider`). Null with the pen off. */
export interface NoteInk {
  plan: InkPlan;
  /** Each inked block's ink layer as measured. */
  sizes: ReadonlyMap<string, InkSize>;
  measure: (block: string, size: InkSize) => void;
  /** Delete or keep ink on the cards after `block` (`SettleResult`: `done` once taken and the list loaded again). */
  settle: (block: string, ids: readonly string[], how: InkSettle) => Promise<SettleResult>;
  /** Each block's ink origin: where its `px` ink is measured from, and where the pen (R1-167) writes from. */
  origins: Registry<InkOrigin>;
  targets: Registry<unknown>;
}

export const InkContext = createContext<NoteInk | null>(null);
export const useInk = (): NoteInk | null => useContext(InkContext);
