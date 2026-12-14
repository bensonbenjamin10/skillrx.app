/**
 * Words handed to Search by the screen that opens it (Find's "See all ›" and "Ask Rx about …"). Search is a POST so the
 * words never sit in a URL (logs, proxies, browser history; the contract's rule), so they travel in memory, read once.
 * `ask`: Rx sums them up as Search opens, as a tap on Search's own row would (D-76: the tap was Find's).
 */
export interface Handed {
  words: string;
  ask: boolean;
}

let held: Handed | null = null;

export function handWords(words: string, ask = false): void {
  held = { words, ask };
}

/** What was handed, read once: Search opened any other way gets nothing. */
export function takeHanded(): Handed {
  const h = held ?? { words: '', ask: false };
  held = null;
  return h;
}
