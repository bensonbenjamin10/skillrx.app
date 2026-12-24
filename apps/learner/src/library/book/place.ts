/** A section's head and its top in the list's scroller. */
export interface Mark {
  n: number;
  top: number;
}

/** Where a doctor is in a part's list: a section (0 before the first), and how far through it, 0 to 1. */
export interface Place {
  n: number;
  share: number;
}

/** The section whose head is the last at or above `line`; null above them all. */
export function sectionAt(marks: readonly Mark[], line: number): number | null {
  let best: number | null = null;
  for (const m of marks) if (m.top <= line) best = m.n;
  return best;
}

/** A section's own stretch of the list; the last one's ends with the list, which starts at the first head or the top. */
function stretch(marks: readonly Mark[], height: number, n: number): { from: number; to: number } | null {
  const first = marks[0]?.top ?? 0;
  if (n === 0) return { from: 0, to: marks.length ? first : height };
  const i = marks.findIndex((m) => m.n === n);
  return i < 0 ? null : { from: marks[i]!.top, to: marks[i + 1]?.top ?? first + height };
}

/** The place at `line`, as a share of its section, so it still means the same rows when their heights change. */
export function placeAt(marks: readonly Mark[], height: number, line: number): Place {
  const n = sectionAt(marks, line + 1) ?? 0;
  const s = stretch(marks, height, n)!;
  return { n, share: s.to > s.from ? Math.min(1, Math.max(0, (line - s.from) / (s.to - s.from))) : 0 };
}

/** The line a place stands at now; the top for a section no longer in the list. */
export function lineOf(marks: readonly Mark[], height: number, place: Place): number {
  const s = stretch(marks, height, place.n);
  return s ? s.from + place.share * (s.to - s.from) : 0;
}
