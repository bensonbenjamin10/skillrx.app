import { createContext, useContext } from 'react';
import type { PenWiring } from './pen/wiring';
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
  /** Each block's row (R1-174): the block's view in the column, its margin notes' origin and where the pen measures them. */
  rows: Registry<InkOrigin>;
  /** The pen (the apps, flag on): its tools being out show the margins' lines, a margin stroke lights its block's edge. */
  pen?: PenWiring;
  /** Opens a block's folded margin notes from its tab (`view`: the tab, the card stands under it on tablet and web). */
  openMargin: (block: string, view: unknown) => void;
  /** The block whose folded notes are open now (its tab is drawn filled). */
  opened: string | null;
  /** The block opened with "Edit with the pen" (review M1): its notes stand in place, unfolded, while the tools are out. */
  editing: string | null;
  /** Each block's tab while it is shown: focus goes back to it when its note closes, and a pen tap on it opens it (L2, L9). */
  tabs: Registry<unknown>;
}

export const InkContext = createContext<NoteInk | null>(null);
export const useInk = (): NoteInk | null => useContext(InkContext);
