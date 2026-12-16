import type { Block, Highlight } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWhenBackOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import { keptOf, type KeptMarks } from './kept';

const NO_HIDDEN: ReadonlySet<string> = new Set();

/** What "Keep them" does to the list on screen: an answer's highlights are added, an Undo's taken off, and it is fetched again. */
export interface HighlightList {
  add: (highlights: readonly Highlight[]) => void;
  drop: (ids: readonly string[]) => void;
  refresh: () => void;
  /**
   * My marks' Remove, while its Undo is offered: the highlight is off the screen and stays off through any listing,
   * though the server still has it. `back`: it is let go of; with the highlight, it is on the screen again (Undo, or
   * a removal that failed).
   */
  hold: (id: string) => void;
  back: (id: string, highlight?: Highlight) => void;
  /** Still held: false once it was let go of, or once a keep brought it back (`add`), which ends the removal. */
  holds: (id: string) => boolean;
  /**
   * The pill's Highlight, before the server has answered: the words are drawn as a highlight at once (`pend`), and
   * that drawing goes (`unpend`) when the answer's own highlight is added or the server refuses it. A pending one is
   * only on this screen: no listing touches it and My marks does not list it.
   */
  pend: (highlight: Highlight) => void;
  unpend: (id: string) => void;
}

/**
 * Where the listing stands, for My marks: `loading` until the first answer; `failed`: no answer yet; `stale`: the
 * note was republished while it was open, so its highlights are places in words that are not on screen.
 */
export type HighlightsStatus = 'loading' | 'ready' | 'failed' | 'stale';

/**
 * The doctor's own highlights in the open note (docs/domains/learning.md, "Highlights"): listed when the note opens
 * and again when asked (when Rx is done, so a change made on another device shows then). The server's list is the
 * truth; an answer to "Keep them" and its Undo change the list on screen at once. A listing that was on its way while
 * one of those landed is thrown away and asked for again, so it cannot put back what was just taken off. A listing
 * that fails draws nothing new and is asked for again when the network is back. `blocks`: the blocks this doctor is
 * shown; `kept` is the highlights among them that the note draws (`keptOf`). `version`: the note on screen. A highlight
 * is a place in the live note: a listing judged against another version than the one on screen (the note was
 * republished while it was open) is not drawn over the older words. `freed` counts the removals the server has taken
 * (My marks' Remove, once its Undo has gone): the note has room for that many more. `kept` also draws the highlights
 * that wait for the server's answer (`pend`); `all` is the server's only. `hidden`: highlights a change waiting on the
 * device hides (the pen's lasso Delete made offline, R1-169 review M6): neither drawn nor listed until it is taken.
 */
export function useHighlights(slug: string, version: number, blocks: readonly Block[], hidden: ReadonlySet<string> = NO_HIDDEN): { kept: KeptMarks; list: HighlightList; all: readonly Highlight[]; status: HighlightsStatus; freed: number } {
  const { client } = useSession();
  const [highlights, setHighlights] = useState<readonly Highlight[]>([]);
  const [pending, setPending] = useState<readonly Highlight[]>([]);
  const [failed, setFailed] = useState(false);
  const [listed, setListed] = useState<'no' | 'yes' | 'stale'>('no');
  const [freed, setFreed] = useState(0);
  /** Highlights My marks is removing: a listing does not bring them back. */
  const held = useRef(new Set<string>());
  /** Moves on with every change made here: a listing asked for before it is stale. */
  const changes = useRef(0);
  const refresh = useCallback(() => {
    const at = changes.current;
    // Asked again after a failure ("Try again" in My marks): it is loading until this answers.
    setFailed(false);
    client.highlights.list({ slug }).then(
      (r) => {
        setFailed(false);
        if (changes.current !== at) return refresh();
        setListed(r.version === version ? 'yes' : 'stale');
        setHighlights(r.version === version ? r.highlights.filter((h) => !held.current.has(h.id)) : []);
      },
      () => setFailed(true),
    );
  }, [client, slug, version]);
  useEffect(refresh, [refresh]);
  useWhenBackOnline(refresh, failed);
  const add = useCallback((more: readonly Highlight[]) => {
    changes.current++;
    // A keep that answers with a highlight My marks was removing has kept it again: the removal is over.
    more.forEach((m) => held.current.delete(m.id));
    setHighlights((all) => [...all.filter((h) => !more.some((m) => m.id === h.id)), ...more]);
  }, []);
  const drop = useCallback((ids: readonly string[]) => {
    changes.current++;
    setHighlights((all) => all.filter((h) => !ids.includes(h.id)));
  }, []);
  const hold = useCallback(
    (id: string) => {
      held.current.add(id);
      drop([id]);
    },
    [drop],
  );
  const back = useCallback(
    (id: string, highlight?: Highlight) => {
      held.current.delete(id);
      // A listing on its way was asked while the highlight was held: it may still carry it, so it is asked again.
      changes.current++;
      if (highlight) return add([highlight]);
      // The server has taken the removal: it is off the screen whatever was drawn meanwhile.
      setHighlights((all) => (all.some((h) => h.id === id) ? all.filter((h) => h.id !== id) : all));
      setFreed((n) => n + 1);
    },
    [add],
  );
  const holds = useCallback((id: string) => held.current.has(id), []);
  const pend = useCallback((h: Highlight) => setPending((all) => [...all, h]), []);
  const unpend = useCallback((id: string) => setPending((all) => (all.some((h) => h.id === id) ? all.filter((h) => h.id !== id) : all)), []);
  const shown = useMemo(() => (hidden.size ? highlights.filter((h) => !hidden.has(h.id)) : highlights), [highlights, hidden]);
  const kept = useMemo(() => {
    const types = new Map(blocks.map((b) => [b.id, b.type]));
    return keptOf(pending.length > 0 ? [...shown, ...pending] : shown, (id) => types.get(id));
  }, [shown, pending, blocks]);
  const status: HighlightsStatus = listed === 'stale' ? 'stale' : listed === 'yes' ? 'ready' : failed ? 'failed' : 'loading';
  return { kept, list: useMemo(() => ({ add, drop, refresh, hold, back, holds, pend, unpend }), [add, drop, refresh, hold, back, holds, pend, unpend]), all: shown, status, freed };
}
