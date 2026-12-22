import type { TopicRead } from '@skillrx/contracts';

type TrustLine = TopicRead['trust'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Nov 2026", in India time. */
export const monthYear = (iso: string): string => {
  const d = new Date(new Date(iso).getTime() + 330 * 60_000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/** What a note is built from, one line each: the book's chapter, then each guideline. */
export const sourcesOf = (t: TrustLine): string[] => [`${t.book.title} ${t.book.edition}, chapter ${t.chapter.number}`, ...t.guidelines];

/** The trust line's parts (canon 07): source book and chapter, the named reviewer, last reviewed. */
export function trustParts(t: TrustLine) {
  return {
    builtFrom: `Built from ${t.book.title} ${t.book.edition}, Ch. ${t.chapter.number}`,
    guidelines: t.guidelines.length ? t.guidelines.join(' · ') : null,
    reviewer: `Reviewed by ${t.reviewedBy}`,
    reviewed: monthYear(t.reviewedAt),
  };
}
