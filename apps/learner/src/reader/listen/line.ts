import { useSyncExternalStore } from 'react';
import type { PartAnchor } from '../rx/anchor';
import type { LinePlace } from './plan';

/**
 * The reading line (boards Listen*, D-50): the sentence Listen is saying, tinted in the note. One line at a time in the
 * app (one note is read aloud at a time), so it is a small store any text part reads with `useListenLine`; only the
 * parts the line enters or leaves draw again as it moves.
 */

/** What a text part draws of the line: the characters of its stored text, all of it, or nothing. */
export type LineHit = [number, number] | 'all' | null;

/**
 * Where the line falls in one part. A sentence with a range tints those characters of its own part; one with no range
 * (a composed item: a table row with its headers, "Section 2. …") tints its whole part, or its whole block when it has
 * no part (every part of it: a row's cells, a list's items).
 */
export function lineIn(line: LinePlace | null, a: PartAnchor | undefined, reveal = false): LineHit {
  if (!line || !a || line.block !== a.block || !!line.reveal !== reveal) return null;
  if (line.part === undefined) return line.range && a.part === undefined && a.cell === undefined ? line.range : line.range ? null : 'all';
  if (line.part !== a.part) return null;
  if (line.cell === undefined) return line.range && a.cell === undefined ? line.range : line.range ? null : 'all';
  if (line.cell !== a.cell) return null;
  return line.range ?? 'all';
}

const key = (h: LineHit): string => (h === null ? '' : h === 'all' ? 'all' : `${h[0]}-${h[1]}`);
const unkey = (k: string): LineHit => {
  if (k === '') return null;
  if (k === 'all') return 'all';
  const [a, b] = k.split('-').map(Number);
  return [a!, b!];
};

let current: LinePlace | null = null;
const listeners = new Set<() => void>();

export const listenLine = {
  get: (): LinePlace | null => current,
  set(next: LinePlace | null) {
    if (current === next) return;
    current = next;
    for (const l of listeners) l();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};

/**
 * This part's share of the reading line; a part the line is not in does not draw again when it moves. `reveal`: the
 * part is a case's reveal (`LinePlace.reveal`).
 */
export function useListenLine(a: PartAnchor | undefined, reveal = false): LineHit {
  const k = useSyncExternalStore(
    listenLine.subscribe,
    () => key(lineIn(current, a, reveal)),
    () => '',
  );
  return unkey(k);
}
