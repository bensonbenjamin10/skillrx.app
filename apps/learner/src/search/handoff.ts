/**
 * Words handed to Search by the screen that opens it (Find's "See all ›"). Search is a POST so the words never sit in
 * a URL (logs, proxies, browser history; the contract's rule), so they travel in memory, read once.
 */
let held: string | null = null;

export function handWords(words: string): void {
  held = words;
}

export function takeWords(): string {
  const w = held ?? '';
  held = null;
  return w;
}
