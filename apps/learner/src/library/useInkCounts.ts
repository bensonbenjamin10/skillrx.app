import type { LibraryNoteRow } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { PEN_ON } from '../reader/ink/flag';
import { onInkSaved } from '../reader/ink/save/saved';
import { useSession } from '../session/context';
import { asksFor, createInkCounts, inkCountOf, type InkCounts } from './inkCounts';

/** Each signed-in doctor's counts, kept while the app runs (a doctor never sees another's on a shared device). */
const stores = new Map<string, InkCounts>();
const EMPTY: ReadonlyMap<string, number> = new Map();

/** The pen marks of the notes on screen (board PenAcrossApp): a note's row reads its count here. Empty: no marks. */
export const InkCountsContext = createContext<ReadonlyMap<string, number>>(EMPTY);
export const useInkCount = (slug: string): number => useContext(InkCountsContext).get(slug) ?? 0;

const noStore: InkCounts = { known: () => undefined, ask: () => {}, subscribe: () => () => {}, version: () => 0, invalidate: () => {}, written: () => false };

/** R1-173, with the pen on: her ink counts for these notes, asked as they show (`inkCounts.ts`). The web reads them too. */
function useInkCountsOn(notes: readonly LibraryNoteRow[]): ReadonlyMap<string, number> {
  const { client, doctor } = useSession();
  const id = doctor?.id ?? null;
  const store = useMemo(() => {
    if (!id) return noStore;
    let s = stores.get(id);
    if (!s) {
      s = createInkCounts((slug) => client.ink.summary({ slug }).then(inkCountOf));
      stores.set(id, s);
    }
    return s;
  }, [client, id]);
  const v = useSyncExternalStore(store.subscribe, store.version, store.version);
  // Her ink saved on a note marks its count stale (review M4); `v` moves, so the notes on screen are asked again.
  useEffect(() => onInkSaved(store.invalidate), [store]);
  // `v`: a note written in since the list was read joins the asks.
  const slugs = useMemo(() => (void v, asksFor(notes, store.written)), [notes, store, v]);
  useEffect(() => store.ask(slugs), [store, slugs]);
  // Back on the Library (from the note she wrote in): counts older than a minute are asked again.
  useFocusEffect(useCallback(() => store.ask(slugs), [store, slugs]));
  return useMemo(() => {
    void v;
    const out = new Map<string, number>();
    for (const s of slugs) {
      const n = store.known(s);
      if (n) out.set(s, n);
    }
    return out.size ? out : EMPTY;
  }, [store, slugs, v]);
}

const useInkCountsOff = (_notes: readonly LibraryNoteRow[]): ReadonlyMap<string, number> => EMPTY;

export const useInkCounts: (notes: readonly LibraryNoteRow[]) => ReadonlyMap<string, number> = PEN_ON ? useInkCountsOn : useInkCountsOff;
