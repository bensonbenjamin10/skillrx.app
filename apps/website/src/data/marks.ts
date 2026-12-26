/** Words marked in a line, from one letter up to another. */
export type Range = [from: number, to: number];

/** `add` with the marks already there, joined where they touch; taken away when it was all marked already. */
export function toggleRange(marks: readonly Range[], add: Range): Range[] {
  if (marks.some(([a, b]) => a <= add[0] && b >= add[1])) return marks.flatMap(([a, b]): Range[] => (a <= add[0] && b >= add[1] ? ([[a, add[0]], [add[1], b]] as Range[]).filter(([x, y]) => y > x) : [[a, b]]));
  const out: Range[] = [];
  for (const [a, b] of [...marks, add].sort((x, y) => x[0] - y[0])) {
    const last = out.at(-1);
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

export interface MarkedPart {
  at: number;
  text: string;
  bold: boolean;
  marked: boolean;
}

/** A line cut where a mark or its bold opening words begin or end. */
export function markedParts(text: string, marks: readonly Range[], boldTo: number): MarkedPart[] {
  const cuts = [...new Set([0, text.length, boldTo, ...marks.flat()])].filter((n) => n >= 0 && n <= text.length).sort((a, b) => a - b);
  return cuts.slice(0, -1).map((at, i) => ({ at, text: text.slice(at, cuts[i + 1]), bold: at < boldTo, marked: marks.some(([a, b]) => a <= at && at < b) }));
}
