import { createContext, useContext, type ReactNode } from 'react';
import { chipLabel, heldAtLimit, type LibraryLimit } from '../../meter/limitView';

/** Opens a note, or the limit sheet when the note is held at the limit (rule 3). */
export type Gate = (slug: string, open: () => void) => void;

/**
 * The daily limit as a part's notes see it (R1-179): the server's limit and the taster, which always opens, the gate
 * every note opening goes through (a part's rows, its preview and Find inside it, review M1; Library Home's Continue
 * card, Find and pane, and Saved, the R1-179 follow-up), and the preview's foot at the limit (rule 4). The default, with
 * no screen's limit around it, holds nothing.
 */
export interface RowsLimit {
  limit: LibraryLimit | null;
  taster: string | null;
  gate: Gate;
  preview: (slug: string) => ReactNode;
}

const open: Gate = (_slug, go) => go();
export const LimitContext = createContext<RowsLimit>({ limit: null, taster: null, gate: open, preview: () => null });

/** A note row's clock chip at the limit ("4 am", rule 2), or null: the row keeps its chevron (the taster included). */
export function useRowLimit(slug: string): string | null {
  const { limit, taster } = useContext(LimitContext);
  return heldAtLimit(slug, limit, taster) ? chipLabel(limit) : null;
}
