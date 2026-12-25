/**
 * The server's finish sentence, cut where the board sets words in bold (OP4): the minutes, the count and the date.
 * The words stay the server's; only their weight is the app's.
 */
const STRONG = /([A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2}(?: \d{4})?|\d+ min|\b\d+\b)/;

export function emphasis(line: string): Array<{ text: string; strong: boolean }> {
  // split with one capture group: what it caught sits at the odd places.
  return line
    .split(STRONG)
    .map((text, i) => ({ text, strong: i % 2 === 1 }))
    .filter((p) => p.text.length > 0);
}
