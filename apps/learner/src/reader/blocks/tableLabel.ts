import type { Span } from '@skillrx/contracts';

const plain = (spans: readonly Span[]): string => spans.map((s) => s.text).join('').trim();

/** How a column's name starts when it says what its cells are ("What you see", "Dose"), not which thing they are about ("Measles", "Low-risk patient"). */
const SAYS_WHAT = /^(what|how|why|who|when|where|which|clues?|examples?|notes?|points?|treatment|causes?|mechanism|dose|features?|regimen|duration|picture|use|uses|test|tests|meaning|finding|findings|signs|action|first (choice|test|step|line)|next step|usual|typical|common|key|main|best|watch for|think of|management|treat)\b/i;

/** The first letter small, for the second name in a line, unless the word is an abbreviation ("ECG"). */
const small = (s: string): string => (/^[A-Z][a-z]/.test(s) ? s[0]!.toLowerCase() + s.slice(1) : s);

/**
 * The one line over a phone's table that says what each row's lines are, in order ("What you see, then the mechanism"),
 * so the rows need no labels (board ReaderPhoneTable). Null where a row could then be misread: more than two lines, a
 * blank among them, or columns named for things to compare (measles beside rubella), whose cells carry their names.
 */
export function rowsHeading(columns: readonly string[], rows: ReadonlyArray<ReadonlyArray<readonly Span[]>>): string | null {
  const heads = columns.slice(1).map((c) => c.trim());
  if (heads.length === 0 || heads.length > 2 || heads.some((h) => !h)) return null;
  if (heads.length === 1) return heads[0]!;
  if (!heads.every((h) => SAYS_WHAT.test(h)) || rows.some((r) => r.slice(1).some((c) => !plain(c)))) return null;
  return `${heads[0]}, then ${small(heads[1]!)}`;
}

/**
 * What a screen reader hears for one row of a table drawn as lines under its name (a phone's table,
 * TableRows): the row name, then each column's name with its value, in order. "Lung. Pain: dull. Onset: slow."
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
