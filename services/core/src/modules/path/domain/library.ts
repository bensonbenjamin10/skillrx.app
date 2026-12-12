import type { BookToc, Library, LibraryNote } from '@skillrx/contracts';
import type { Plan } from './planner';

/** The doctor's state in a note they touched (learning's `ShelfNote`, by shape). */
export interface ShelfEntry {
  slug: string;
  finishedAt: Date | null;
  readFraction: number | null;
  /** When the doctor's place in the note was last saved; null when they never opened it. */
  placedAt: Date | null;
  checksAnswered: number;
  checksRight: number;
}

export interface LibraryInput {
  subject: Library['subject'];
  /** True when this is the subject the doctor's goal learns on: only then is a note `today`. */
  own: boolean;
  /** The subject's live topic map; null when nothing is published for it. */
  map: BookToc | null;
  /** The plan laid over the map's topics: each note's minutes at the doctor's depth and pace, and Today's topic. */
  plan: Plan;
  /** The week of the plan today falls in (1 is its first week). */
  week: number;
  shelf: readonly ShelfEntry[];
  elsewhere: Library['elsewhere'];
}

/** Minutes left from a place `fraction` of the way in: never under a minute, never more than the note. */
export const minutesLeftAt = (minutes: number, fraction: number): number => Math.max(1, Math.min(minutes, Math.round(minutes * (1 - fraction))));

/**
 * Where the doctor stands in one note, in the one wording the Library and the Path share: `read` once finished; else
 * `today` when it is the topic Today offers; else `continue` when their saved place is past the first block; else
 * `new`. `minutesLeft` for any unfinished note they are part-way through (so a part-read `today` note has it too).
 * A read note's score is the first win's: right out of the checks answered, never more than the note has.
 */
export function standing(
  t: { slug: string; checks: number },
  minutes: number,
  mine: ShelfEntry | undefined,
  todaySlug: string | null,
): Pick<LibraryNote, 'state' | 'minutes' | 'minutesLeft' | 'checks' | 'checksAnswered' | 'checksRight'> {
  const finished = !!mine?.finishedAt;
  const partWay = !finished && mine?.readFraction != null;
  return {
    state: finished ? 'read' : t.slug === todaySlug ? 'today' : partWay ? 'continue' : 'new',
    minutes,
    minutesLeft: partWay ? minutesLeftAt(minutes, mine!.readFraction!) : null,
    checks: t.checks,
    checksAnswered: Math.min(t.checks, mine?.checksAnswered ?? 0),
    checksRight: Math.min(t.checks, mine?.checksAnswered ?? 0, mine?.checksRight ?? 0),
  };
}

/** The topic Today offers, when this is the doctor's own subject and there is a session to start. */
export const todaySlugOf = (plan: Plan, own = true): string | null => (own && plan.status === 'ready' ? (plan.current?.slug ?? null) : null);

/**
 * The Library (R1-36), pure: the map's chapters in book order, grouped by the book's part (a part's chapters stay
 * together where its first chapter falls; chapters with no part set make one group with no title, last), each live note
 * with the doctor's state:
 *
 * - where the doctor stands in it ({@link standing}; only the doctor's own subject has a `today`).
 * - `planWeek` for an unfinished note of the doctor's own subject: the week of the plan its day falls in, never one
 *   already past (a note the doctor is behind on is this week's, as Today offers it), and this week for the next
 *   unread note wherever the schedule put it (Today counts it in this week, and the Path lists it there).
 * - `continue` at the top: the part-read, unfinished note whose place was saved last.
 */
export function libraryFrom(i: LibraryInput): Library {
  const base = { subject: i.subject, own: i.own };
  if (!i.map || !i.map.chapters.length) return { ...base, book: null, notes: 0, read: 0, continue: null, parts: [], elsewhere: i.elsewhere };
  const queued = new Map(i.plan.queue.map((t) => [t.slug, t] as const));
  const shelf = new Map(i.shelf.map((s) => [s.slug, s] as const));
  const todaySlug = todaySlugOf(i.plan, i.own);
  const nextSlug = i.plan.current?.slug ?? null;

  const parts = new Map<string | null, LibraryNote[]>();
  for (const c of [...i.map.chapters].sort((a, b) => a.number - b.number)) {
    const notes = parts.get(c.part) ?? [];
    for (const t of [...c.topics].sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))) {
      const mine = shelf.get(t.slug);
      const laid = queued.get(t.slug);
      const where = standing(t, laid?.minutes ?? 1, mine, todaySlug);
      const week = t.slug === nextSlug ? i.week : Math.max(i.week, Math.floor((laid?.day ?? 0) / 7) + 1);
      notes.push({
        slug: t.slug,
        title: t.title,
        chapter: { number: c.number, title: c.title, pages: c.pages },
        ...where,
        planWeek: i.own && where.state !== 'read' && laid && laid.day >= 0 ? week : null,
        sections: t.sections,
        reviewedBy: t.reviewedBy,
        reviewedAt: t.reviewedAt,
      });
    }
    if (notes.length) parts.set(c.part, notes);
  }
  // The group with no part set goes last, whatever chapter it starts at.
  const ordered = [...parts.entries()].sort(([a], [b]) => Number(a === null) - Number(b === null));
  const all = ordered.flatMap(([, notes]) => notes);
  const partRead = all
    .filter((n) => n.minutesLeft !== null)
    .sort((a, b) => (shelf.get(b.slug)?.placedAt?.getTime() ?? 0) - (shelf.get(a.slug)?.placedAt?.getTime() ?? 0) || a.slug.localeCompare(b.slug));
  return {
    ...base,
    book: { slug: i.map.book.slug, title: i.map.book.title, edition: i.map.book.edition, shortLabel: i.map.book.shortLabel },
    notes: all.length,
    read: all.filter((n) => n.state === 'read').length,
    continue: partRead[0]?.slug ?? null,
    parts: ordered.map(([title, notes]) => ({ title, read: notes.filter((n) => n.state === 'read').length, notes })),
    elsewhere: null,
  };
}
