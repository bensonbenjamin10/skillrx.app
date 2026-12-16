import { createContext, useContext } from 'react';
import { chipLabel, heldAtLimit, type LibraryLimit } from '../../meter/limitView';

/** The daily limit as the Library's rows see it (R1-179): the server's limit and the taster, which always opens. */
export interface RowsLimit {
  limit: LibraryLimit | null;
  taster: string | null;
}

export const LimitContext = createContext<RowsLimit>({ limit: null, taster: null });

/** A note row's clock chip at the limit ("4 am", rule 2), or null: the row keeps its chevron (the taster included). */
export function useRowLimit(slug: string): string | null {
  const { limit, taster } = useContext(LimitContext);
  return heldAtLimit(slug, limit, taster) ? chipLabel(limit) : null;
}
