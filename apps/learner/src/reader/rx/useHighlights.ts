import type { Block, Highlight } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWhenBackOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import { keptOf, type KeptMarks } from './kept';

/** What "Keep them" does to the list on screen: an answer's highlights are added, an Undo's taken off, and it is fetched again. */
export interface HighlightList {
  add: (highlights: readonly Highlight[]) => void;
  drop: (ids: readonly string[]) => void;
  refresh: () => void;
}

/**
 * The doctor's own highlights in the open note (docs/domains/learning.md, "Highlights"): listed when the note opens
 * and again when asked (when Rx is done, so a change made on another device shows then). The server's list is the
 * truth; an answer to "Keep them" and its Undo change the list on screen at once. A listing that was on its way while
 * one of those landed is thrown away and asked for again, so it cannot put back what was just taken off. A listing
 * that fails draws nothing new and is asked for again when the network is back. `blocks`: the blocks this doctor is
 * shown; `kept` is the highlights among them that the note draws (`keptOf`). `version`: the note on screen. A highlight
 * is a place in the live note: a listing judged against another version than the one on screen (the note was
 * republished while it was open) is not drawn over the older words.
 */
export function useHighlights(slug: string, version: number, blocks: readonly Block[]): { kept: KeptMarks; list: HighlightList } {
  const { client } = useSession();
  const [highlights, setHighlights] = useState<readonly Highlight[]>([]);
  const [failed, setFailed] = useState(false);
  /** Moves on with every change made here: a listing asked for before it is stale. */
  const changes = useRef(0);
  const refresh = useCallback(() => {
    const at = changes.current;
    client.highlights.list({ slug }).then(
      (r) => {
        setFailed(false);
        if (changes.current === at) setHighlights(r.version === version ? r.highlights : []);
        else refresh();
      },
      () => setFailed(true),
    );
  }, [client, slug, version]);
  useEffect(refresh, [refresh]);
  useWhenBackOnline(refresh, failed);
  const add = useCallback((more: readonly Highlight[]) => {
    changes.current++;
    setHighlights((all) => [...all.filter((h) => !more.some((m) => m.id === h.id)), ...more]);
  }, []);
  const drop = useCallback((ids: readonly string[]) => {
    changes.current++;
    setHighlights((all) => all.filter((h) => !ids.includes(h.id)));
  }, []);
  const kept = useMemo(() => {
    const types = new Map(blocks.map((b) => [b.id, b.type]));
    return keptOf(highlights, (id) => types.get(id));
  }, [highlights, blocks]);
  return { kept, list: useMemo(() => ({ add, drop, refresh }), [add, drop, refresh]) };
}
