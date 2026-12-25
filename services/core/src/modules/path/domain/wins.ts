import { readingDate, type BookMap } from '@skillrx/contracts';
import { weekOf } from './today';

/**
 * A win to tell the doctor about (R1-213, D-97): a part of her book she finished, or a 7-day or 30-day streak. Said
 * the day after it happened, at her reminder time: one message a day, and a part finished late at night still counts
 * the next day. Pure.
 */
export type NudgeWin = { kind: 'part'; number: number | null; part: string; notes: number } | { kind: 'streak'; days: number };

/** The streaks worth a message, longest first. */
export const STREAK_WINS: readonly number[] = [30, 7];

export interface WinInput {
  /** Her subject's whole books, every chapter with or without a note (content's book maps). Empty: nothing published. */
  books: readonly BookMap[];
  /** Her finished topics, with when she finished each. */
  finished: ReadonlyArray<{ topicSlug: string; completedAt: Date }>;
  tz: string;
  /** The reading day the win must have happened on (yesterday, in her zone). */
  day: string;
  /** Her active reading days (studied, read, rated or listened), as Today's streak reads them. */
  active: ReadonlySet<string>;
  /** The days she set off: they pass over, never end, a streak. */
  off: ReadonlySet<string>;
}

/** The win of `day`, a finished part before a streak, or null. */
export function winOf(i: WinInput): NudgeWin | null {
  for (const book of i.books) {
    const part = partFinishedOn(book, i);
    if (part) return part;
  }
  if (!i.active.has(i.day)) return null;
  const { streak } = weekOf(i.day, i.active, i.off);
  return STREAK_WINS.includes(streak) ? { kind: 'streak', days: streak } : null;
}

/**
 * The part of the book she has read whole, the last of its notes on `day`. Whole, as the Library counts it: EVERY
 * chapter of the part has a note, its own or one that covers it (`alsoCovers`), and she has finished all of those
 * notes. A part with a chapter still on the way is never done; a chapter in no part is in none. A note published into
 * a part after she finished it opens the part again, and finishing that note is a win again.
 */
function partFinishedOn(book: BookMap, { finished, tz, day }: WinInput): NudgeWin | null {
  const when = new Map(finished.map((f) => [f.topicSlug, f.completedAt.getTime()]));
  const cover = new Map<number, string>();
  for (const c of book.chapters) for (const t of c.topics) for (const n of t.alsoCovers) if (!cover.has(n)) cover.set(n, t.slug);
  const parts = new Map<string, { number: number | null; notes: Set<string>; whole: boolean }>();
  for (const c of book.chapters) {
    if (!c.part) continue;
    const p = parts.get(c.part) ?? { number: c.partNumber, notes: new Set<string>(), whole: true };
    parts.set(c.part, p);
    const own = c.topics.map((t) => t.slug);
    const by = cover.get(c.number);
    if (own.length) own.forEach((s) => p.notes.add(s));
    else if (by) p.notes.add(by);
    else p.whole = false;
  }
  for (const [part, p] of parts) {
    if (!p.whole || !p.notes.size) continue;
    const at = [...p.notes].map((s) => when.get(s));
    if (at.some((t) => t === undefined)) continue;
    if (readingDate(new Date(Math.max(...(at as number[]))), tz) === day) return { kind: 'part', number: book.parts.find((x) => x.title === part)?.number ?? p.number, part, notes: p.notes.size };
  }
  return null;
}
