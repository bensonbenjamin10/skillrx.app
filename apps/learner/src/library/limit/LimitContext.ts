import { createContext, useContext, type ReactNode } from 'react';
import { chipLabel, everyMetered, heldAtLimit, type LibraryLimit, type Metered } from '../../meter/limitView';

/** Opens a note, or the limit sheet when the note is held at the limit (rule 3). */
export type Gate = (slug: string, open: () => void) => void;

/**
 * The daily limit as a part's notes see it (R1-179): the server's limit and billing's word on which notes it meters
 * (R1-186, `meteredNotes`; the taster and a plan holder's notes never are, so they always open), the gate
 * every note opening goes through (a part's rows, its preview and Find inside it, review M1; Library Home's Continue
 * card, Find and pane, and Saved, the R1-179 follow-up), and the preview's foot at the limit (rule 4). The default, with
 * no screen's limit around it, holds nothing.
 */
export interface RowsLimit {
  limit: LibraryLimit | null;
  metered: Metered;
  gate: Gate;
  preview: (slug: string) => ReactNode;
}

const open: Gate = (_slug, go) => go();
export const LimitContext = createContext<RowsLimit>({ limit: null, metered: everyMetered, gate: open, preview: () => null });

/** A note row's clock chip at the limit ("4 am", rule 2), or null: the row keeps its chevron (an unmetered note included). */
export function useRowLimit(slug: string): string | null {
  const { limit, metered } = useContext(LimitContext);
  return heldAtLimit(slug, limit, metered) ? chipLabel(limit) : null;
}
