import type { Span } from '@skillrx/contracts';

/** Where a piece of a concept's words sits in its link: a mark, a kept highlight or a found word can cut one link in two. */
export interface LinkPiece {
  /** The link's whole words (its name for a screen reader, which hears it once). */
  whole: string;
  /** The piece that starts the link: it alone is named and reached by the keys. */
  first: boolean;
  /** The piece that ends it: the amber dot goes after it. */
  last: boolean;
  /** Which link of the text it is (0 first): with the text's own id it keys the link's place. */
  index: number;
}

/**
 * Follows the runs of one text as they are drawn, in order, and says where each concept run falls in its link. Call
 * `next` once per drawn run (cut or not); the runs must add up to the spans' text, as `cutSpans` and the found words do.
 */
export function linkPieces(spans: readonly Span[]): { next: (text: string) => LinkPiece | null } {
  const links: { start: number; end: number; whole: string }[] = [];
  let o = 0;
  for (const s of spans) {
    if (s.concept) links.push({ start: o, end: o + s.text.length, whole: s.text });
    o += s.text.length;
  }
  let at = 0;
  return {
    next(text) {
      const from = at;
      at += text.length;
      const index = links.findIndex((l) => from >= l.start && from < l.end);
      const link = links[index];
      return link ? { whole: link.whole, first: from === link.start, last: at >= link.end, index } : null;
    },
  };
}
