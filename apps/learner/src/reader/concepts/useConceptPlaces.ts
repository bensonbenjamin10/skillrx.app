import type { ConceptPlaces } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';

/** "Also in" for the open peek: still coming (`loading`), here (`ready`), or left out (`none`: offline, failed, or none yet). */
export type PlacesState = { kind: 'loading' } | { kind: 'ready'; places: ConceptPlaces } | { kind: 'none' };

/**
 * Where else the open concept is linked (R1-20c `places`), asked once per concept while this note is open and kept. The
 * peek never shows an error for it (board LinkStates, "still loading": if that line can't load it is left out), and
 * offline it is not asked; a failure is asked again the next time the peek opens.
 */
export function useConceptPlaces(slug: string | null, from: string, online: boolean): PlacesState {
  const { client } = useSession();
  const kept = useRef(new Map<string, ConceptPlaces>());
  const [got, setGot] = useState<{ slug: string; state: PlacesState } | null>(null);
  useEffect(() => {
    if (!slug || kept.current.has(slug) || !online) return;
    let live = true;
    setGot({ slug, state: NONE });
    // The grey chips stand in only when it is slow (design pass on PR 170): a quick answer grows the peek once.
    const slow = setTimeout(() => setGot((g) => (g?.slug === slug && g.state === NONE ? { slug, state: LOADING } : g)), SLOW_MS);
    client.concepts.places({ slug }, { from }).then(
      (places) => {
        kept.current.set(slug, places);
        if (live) setGot({ slug, state: { kind: 'ready', places } });
      },
      () => live && setGot({ slug, state: { kind: 'none' } }),
    );
    return () => {
      live = false;
      clearTimeout(slow);
    };
  }, [slug, from, online, client]);
  if (!slug) return NONE;
  const have = kept.current.get(slug);
  if (have) return { kind: 'ready', places: have };
  // Offline while it was coming: its answer is not waited for, so nothing stands in for it.
  if (!online) return NONE;
  return got?.slug === slug ? got.state : NONE;
}

/** How long "Also in" may take before grey chips hold its place. */
const SLOW_MS = 300;
const NONE: PlacesState = { kind: 'none' };
const LOADING: PlacesState = { kind: 'loading' };
