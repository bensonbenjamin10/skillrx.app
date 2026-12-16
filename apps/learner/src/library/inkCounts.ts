import type { InkSummaryResponse, LibraryNoteRow } from '@skillrx/contracts';

/**
 * The Library's pen mark (board PenAcrossApp, "Library: where you wrote"; R1-173): a note she wrote in shows a pen and
 * how many of its paragraphs and pictures carry her ink (the rows My marks lists for it). Pure, with one small store.
 *
 * Today the count comes from each note's own summary (`GET …/ink/summary`), asked only for the notes she has opened
 * (ink is written only in the reader), a few at a time, and kept a minute. A per-doctor summary of every note with ink
 * (one call for the Library) is the server change this waits on; the store's `fetch` is the one place that changes.
 */
export const inkCountOf = (s: Pick<InkSummaryResponse, 'blocks'>): number => s.blocks.length;

/** The notes worth asking about: those she has opened (a new note has no ink), each once. */
export const asksFor = (notes: readonly Pick<LibraryNoteRow, 'slug' | 'state'>[]): string[] => [...new Set(notes.filter((n) => n.state !== 'new').map((n) => n.slug))];

/** What the mark says to a screen reader: "Your ink on 3 parts of this note". */
export const inkCountLabel = (n: number): string => `Your ink on ${n} ${n === 1 ? 'part' : 'parts'} of this note`;

export interface InkCounts {
  /** The count known for a note (0: no ink), or undefined while not known. */
  known: (slug: string) => number | undefined;
  /** Asks for each note not known, or known longer than `keepMs` ago, `limit` at a time. */
  ask: (slugs: readonly string[]) => void;
  subscribe: (changed: () => void) => () => void;
  /** Moves on each time a count lands (for `useSyncExternalStore`). */
  version: () => number;
}

export interface InkCountsOptions {
  limit?: number;
  keepMs?: number;
  now?: () => number;
}

/** `fetch` answers a note's count; a failure leaves it unknown (no mark) until it is asked again. */
export function createInkCounts(fetch: (slug: string) => Promise<number>, { limit = 3, keepMs = 60_000, now = Date.now }: InkCountsOptions = {}): InkCounts {
  const counts = new Map<string, { n: number; at: number }>();
  const asking = new Set<string>();
  const queue: string[] = [];
  const listeners = new Set<() => void>();
  let v = 0;
  const changed = () => {
    v += 1;
    for (const l of listeners) l();
  };
  const next = () => {
    while (asking.size < limit && queue.length) {
      const slug = queue.shift()!;
      asking.add(slug);
      void fetch(slug).then(
        (n) => {
          counts.set(slug, { n, at: now() });
          asking.delete(slug);
          changed();
          next();
        },
        () => {
          asking.delete(slug);
          next();
        },
      );
    }
  };
  return {
    known: (slug) => counts.get(slug)?.n,
    ask: (slugs) => {
      for (const s of slugs) {
        const c = counts.get(s);
        if (asking.has(s) || queue.includes(s) || (c && now() - c.at < keepMs)) continue;
        queue.push(s);
      }
      next();
    },
    subscribe: (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    version: () => v,
  };
}
