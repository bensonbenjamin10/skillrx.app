import type { Span } from '@skillrx/contracts';

/**
 * A table's columns sized by their content (round 3, A15): a column is never narrower than its longest word needs, so a
 * word wraps only at a space (or after a hyphen) and is never broken mid-word ("immunocompromised"). Widths are an
 * estimate from character counts, deliberately generous: a word's advance in Inter is at most {@link EM_PER_CHAR} of
 * the font size per character on average, even for a run of "m"s.
 */
export const EM_PER_CHAR = 0.62;
/** The clear space after a cell (`TableView`), and a little for a word wider than the estimate. */
export const CELL_CHROME = 26;
/** No column is narrower than this, however short its words. */
export const MIN_COLUMN = 96;

const plain = (spans: readonly Span[]): string => spans.map((s) => s.text).join('');

/**
 * The longest unbreakable run in a text: words split at spaces, and after a hyphen or a slash where the renderer breaks
 * there (`hyphenBreaks`: the browser does; Android's text layout does not reliably, and broke "Healthcare-associated"
 * mid-word on the device test of 12 Dec, so in the apps a hyphenated compound counts as one word).
 */
export function longestWord(text: string, hyphenBreaks = true): number {
  return text.split(hyphenBreaks ? /\s+|(?<=[-/])/ : /\s+/).reduce((m, w) => Math.max(m, w.length), 0);
}

export interface TableSizing {
  /** Each column's width. */
  widths: number[];
  /** The narrowest the table can be with no word broken. */
  natural: number;
}

/**
 * Column widths for a table shown `view` wide. Each column gets the room its longest word needs (head at `headSize`,
 * cells at `bodySize`); the rest of `view` is shared out by how much text each column holds, so a column of long
 * sentences gets more room than one of names. When the words alone need more than `view`, the widths add up to more
 * than `view` and the table scrolls sideways. `fontScale` is the doctor's text size setting (the layout seam's
 * `useFontScale`): at an accessibility size the words are wider, and so are the columns, so none is broken mid-word.
 * `hyphenBreaks`: whether the renderer wraps after a hyphen ({@link longestWord}).
 */
export function tableColumns(
  columns: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<readonly Span[]>>,
  view: number,
  bodySize: number,
  headSize: number,
  fontScale = 1,
  hyphenBreaks = true,
): TableSizing {
  const mins = columns.map((head, i) => {
    const body = rows.reduce((m, r) => Math.max(m, longestWord(plain(r[i] ?? []), hyphenBreaks)), 0);
    const need = Math.max(longestWord(head, hyphenBreaks) * headSize, body * bodySize) * fontScale * EM_PER_CHAR + CELL_CHROME;
    return Math.max(MIN_COLUMN, Math.ceil(need));
  });
  const natural = mins.reduce((a, b) => a + b, 0);
  const extra = view - natural;
  if (extra <= 0) return { widths: mins, natural };
  const weights = columns.map((head, i) => Math.max(head.length, rows.reduce((s, r) => s + plain(r[i] ?? []).length, 0) / Math.max(1, rows.length)));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const widths = mins.map((m, i) => Math.floor(m + (extra * weights[i]!) / total));
  // Whatever rounding left goes to the last column, so the table fills its view exactly.
  widths[widths.length - 1]! += view - widths.reduce((a, b) => a + b, 0);
  return { widths, natural };
}

/**
 * Whether a table is drawn as rows of lines (round 4, R4-01): only on a phone, and only when the content says its first
 * column names the row (`rowHeaders`) and the grid would not fit (three or more columns, or words wider than the
 * column). A table of independent columns (major and minor criteria) stays a grid and scrolls sideways with its fade:
 * a row titled by one column would pair cells that are not a pair.
 */
export function tableAsRows(t: { rowHeaders: boolean | undefined; columns: number; natural: number; contentWidth: number; phone: boolean; rowsFrom: number }): boolean {
  return t.phone && t.rowHeaders === true && t.columns >= 2 && (t.columns >= t.rowsFrom || t.natural > t.contentWidth);
}
