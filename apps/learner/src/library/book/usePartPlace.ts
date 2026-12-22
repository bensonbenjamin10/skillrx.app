import { useEffect, useRef } from 'react';
import { placeIn, usePartJump } from './usePartJump';

/**
 * Where a part opens and stays: at the section its URL names (`at`: from Find, or a link), else where the doctor left it
 * this run of the app, else at `start`; and still there after the window turns between panes (`shape`). `ready`: its list is drawn.
 */
export function usePartPlace({ under, place, at, start = null, ready, shape }: { under: number; place: string; at: number | null; start?: number | null; ready: boolean; shape: string }) {
  const jumper = usePartJump(under, place);
  const jumped = useRef<{ list: string; at: number | null } | null>(null);
  const startRef = useRef(start);
  startRef.current = start;
  const { jump } = jumper;
  const jumpRef = useRef(jump);
  jumpRef.current = jump;
  const list = `${place}:${shape}`;
  // Read before the list is first measured, which starts keeping a new place.
  const left = useRef<{ list: string; at: number | null }>({ list: '', at: null });
  if (left.current.list !== list) left.current = { list, at: placeIn(place) };
  useEffect(() => {
    const was = jumped.current;
    if (!ready || (was?.list === list && was.at === at)) return;
    jumped.current = { list, at };
    // The same list with its section let go of (a note chosen in it): it stays where it is.
    if (was?.list === list && at === null) return;
    const to = at ?? left.current.at ?? startRef.current;
    if (to === null) return;
    const t = setTimeout(() => void jumpRef.current(to), 60);
    return () => clearTimeout(t);
  }, [ready, at, list]);
  return jumper;
}
