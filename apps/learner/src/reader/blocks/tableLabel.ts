import type { Span } from '@skillrx/contracts';

const plain = (spans: readonly Span[]): string => spans.map((s) => s.text).join('').trim();

/**
 * What a screen reader hears for one row of a table whose halves are drawn apart (a phone's still first column beside
 * the scrolling rest): the row name, then each column's name with its value, in order. "Lung. Pain: dull. Onset: slow."
 */
export function tableRowLabel(columns: readonly string[], row: ReadonlyArray<readonly Span[]>): string {
  const [name, ...rest] = row;
  const parts = rest.map((cell, i) => {
    const head = columns[i + 1]?.trim();
    const value = plain(cell) || 'blank';
    return head ? `${head}: ${value}` : value;
  });
  return [plain(name ?? []), ...parts].filter(Boolean).join('. ') + '.';
}
