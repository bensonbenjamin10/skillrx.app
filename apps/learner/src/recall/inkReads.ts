import type { InkLine } from '../reader/ink/engine';
import type { CardSource } from './source';
import { cardInk, type CardInk } from './cardInk';

/**
 * The note's ink, read once per topic while recall is open (R1-173, review M3): the reads live as long as the recall
 * screen, not as long as one card, so the second card of a topic asks nothing. A read that failed (null) is forgotten
 * and asked again for the next card of that topic. Pure: `list` is the call.
 */
export interface InkReads {
  read(slug: string): Promise<readonly InkLine[] | null>;
}

export function inkReads(list: (slug: string) => Promise<readonly InkLine[] | null>): InkReads {
  const reads = new Map<string, Promise<readonly InkLine[] | null>>();
  return {
    read(slug) {
      let p = reads.get(slug);
      if (!p) {
        p = list(slug).then((lines) => {
          if (!lines) reads.delete(slug);
          return lines;
        });
        reads.set(slug, p);
      }
      return p;
    },
  };
}

/** The ink the card's back shows, and the section it is labelled by. */
export interface ShownInk {
  ink: CardInk;
  section: string;
}

/**
 * What the card's ink is right now: `known` once both the topic's ink and the card's source block have been read (or
 * can't be); `shown` the ink to show then, if any. `lines` null: the topic's ink is not read yet.
 */
export function inkNow(lines: readonly InkLine[] | null, source: CardSource): { known: boolean; shown: ShownInk | null } {
  if (!lines || source.state === 'loading') return { known: false, shown: null };
  if (source.state === 'none') return { known: true, shown: null };
  const ink = cardInk(lines, source.view.block);
  return { known: true, shown: ink ? { ink, section: source.view.section } : null };
}

/** What was decided for one turn of a card (`key`) at its reveal. */
export interface KeptInk {
  key: string;
  shown: ShownInk | null;
}

/**
 * The card's ink is decided once, at the reveal (review M3): known then, it shows with the answer; not known yet, the
 * card shows none, rather than growing a round-trip later and moving the rating buttons under her finger. Before the
 * reveal nothing is kept. Pure.
 */
export function inkAtReveal(kept: KeptInk | null, key: string, revealed: boolean, now: { known: boolean; shown: ShownInk | null }): KeptInk | null {
  if (!revealed) return null;
  if (kept && kept.key === key) return kept;
  return { key, shown: now.known ? now.shown : null };
}
