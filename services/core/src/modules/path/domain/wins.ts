import { readingDate, type BookToc } from '@skillrx/contracts';
import { weekOf } from './today';

/**
 * A win to tell the doctor about (R1-213, D-97): a part of her book she finished, or a 7-day or 30-day streak. Said
 * the day after it happened, at her reminder time: one message a day, and a part finished late at night still counts
 * the next day. Pure.
 */
export type NudgeWin = { kind: 'part'; part: string; notes: number } | { kind: 'streak'; days: number };

/** The streaks worth a message, longest first. */
export const STREAK_WINS: readonly number[] = [30, 7];

export interface WinInput {
  /** Her book's live topic map (each chapter names its part, or null). Null: nothing published. */
  map: BookToc | null;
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
  const part = partFinishedOn(i);
  if (part) return part;
  if (!i.active.has(i.day)) return null;
  const { streak } = weekOf(i.day, i.active, i.off);
  return STREAK_WINS.includes(streak) ? { kind: 'streak', days: streak } : null;
}

/**
 * The part whose every live note she has finished, the last of them on `day`. A chapter with no part is in none; a note
 * published into a part after she finished it opens the part again, and finishing that note is a win again.
 */
function partFinishedOn({ map, finished, tz, day }: WinInput): NudgeWin | null {
  if (!map) return null;
  const when = new Map(finished.map((f) => [f.topicSlug, f.completedAt]));
  const parts = new Map<string, Set<string>>();
  for (const c of map.chapters) {
    if (!c.part || !c.topics.length) continue;
    const slugs = parts.get(c.part) ?? new Set<string>();
    for (const t of c.topics) slugs.add(t.slug);
    parts.set(c.part, slugs);
  }
  for (const [part, slugs] of parts) {
    let last = 0;
    for (const s of slugs) {
      const at = when.get(s)?.getTime();
      if (at === undefined) {
        last = -1;
        break;
      }
      last = Math.max(last, at);
    }
    if (last > 0 && readingDate(new Date(last), tz) === day) return { kind: 'part', part, notes: slugs.size };
  }
  return null;
}
