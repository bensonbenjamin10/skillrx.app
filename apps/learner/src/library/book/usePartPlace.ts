import { useCallback, useEffect, useRef } from 'react';
import { placeIn, usePartJump } from './usePartJump';
import type { Place } from './place';

interface Options {
  /** The height held over the list's top. */
  under: number;
  /** The part, by subject and number. */
  place: string;
  /** The section the URL names. */
  at: number | null;
  /** The note open beside the list. */
  open?: string | null;
  /** The part is in, so its list is drawn when Find is not. */
  ready: boolean;
  /** Find's results stand where the list was. */
  away: boolean;
  /** Its rows' height changes with this. */
  shape: string;
}

/**
 * Where a part opens and stays: at the section its URL names (`at`: from Find, or a link), else where the doctor left it
 * this run of the app, else at the note open beside it. Kept when the window turns (`shape`) and through a Find; a note
 * chosen in Find is brought into view when Find closes. `goTo`: a section now, or as soon as Find has closed (0: the top).
 */
export function usePartPlace({ under, place, at, open = null, ready, away, shape }: Options) {
  const jumper = usePartJump(under, place, away);
  const { jump, restore, reveal, toTop } = jumper;
  const list = `${place}:${shape}`;
  const drawn = ready && !away;
  // Read before the list is measured again, or Find takes its scroller: both start keeping a new place.
  const left = useRef<{ list: string; away: boolean; at: Place | null; open: string | null }>({ list: '', away: false, at: null, open });
  if (left.current.list !== list || (away && !left.current.away)) left.current = { list, away, at: placeIn(place), open: left.current.list === list || !away ? open : left.current.open };
  const jumped = useRef<{ list: string; at: number | null } | null>(null);
  const wanted = useRef<number | null>(null);
  const opened = useRef(open);
  opened.current = open;
  useEffect(() => {
    if (!drawn) return;
    const was = jumped.current;
    const back = left.current.away;
    left.current.away = false;
    if (!back && was?.list === list && was.at === at) return;
    jumped.current = { list, at };
    const go = wanted.current;
    wanted.current = null;
    const t = setTimeout(() => {
      if (go !== null) return void (go === 0 ? toTop() : jump(go));
      if (at !== null && (was?.at !== at || !was.list.startsWith(`${place}:`))) return void jump(at);
      // The same list with its section let go of (a note chosen in it): it stays where it is.
      if (!back && was?.list === list) return;
      if (back && opened.current !== left.current.open) return void reveal();
      if (left.current.at) return void restore(left.current.at);
      if (opened.current) void reveal();
    }, 60);
    return () => clearTimeout(t);
  }, [drawn, at, list, place, jump, restore, reveal, toTop]);
  const isAway = useRef(away);
  isAway.current = away;
  const goTo = useCallback(
    (n: number) => {
      if (isAway.current) wanted.current = n;
      else if (n === 0) toTop();
      else setTimeout(() => void jump(n), 50);
    },
    [jump, toTop],
  );
  return { ...jumper, goTo };
}
