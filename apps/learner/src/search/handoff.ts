/**
 * Words handed to Search by the screen that opens it (Find's "See all ›" and "Ask Rx about …"). Search is a POST so the
 * words never sit in a URL (logs, proxies, browser history; the contract's rule), so they travel in memory, read once.
 * `ask`: Rx sums them up as Search opens, as a tap on Search's own row would (D-76: the tap was Find's).
 */
let held: { words: string; ask: boolean } | null = null;

export function handWords(words: string, ask = false): void {
  held = { words, ask };
}

/** The words, read once; whether Rx is to be asked stays for `takeAsk`. */
export function takeWords(): string {
  const w = held?.words ?? '';
  held = held?.ask ? { words: '', ask: true } : null;
  return w;
}

/** Whether the screen that opened Search asked Rx too; read once, after `takeWords`. */
export function takeAsk(): boolean {
  const a = held?.ask ?? false;
  held = null;
  return a;
}
