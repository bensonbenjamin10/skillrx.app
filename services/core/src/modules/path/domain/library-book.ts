import { type BookMap, isShortNote, type LibraryContents, type LibraryCounts, type LibraryHome, type LibraryNoteRow, type LibraryPart, type LibraryStates, nearestNotes, sectionMinutes } from '@skillrx/contracts';
import { standing, todaySlugOf, type ShelfEntry } from './library';
import type { Plan } from './planner';

/**
 * The Library at full-book scale (R1-95), pure: one whole book (content's `BookMap`), the plan laid over its subject's
 * notes
 * and the doctor's shelf, read a screen at a time. Every number on a row is `standing`'s, the one the Library, the
 * Path and Today already share. A chapter that sits in no part is in part 0.
 */
export interface BookInput {
  subject: LibraryHome['subject'];
  /** True when this is the subject the doctor's goal learns on: only then is a note `today` or in a plan week. */
  own: boolean;
  book: BookMap;
  /** Every book of the subject with live notes, `book` among them, in the plan's order: the plan is laid over them all (ADR-0040). */
  books: readonly BookMap[];
  plan: Plan;
  shelf: readonly ShelfEntry[];
  /** Billing's answer for this doctor now (READING_ALLOWANCE `metering`, read once per answer): is reading `slug` metered? */
  metered: (slug: string) => boolean;
}

type Chapter = BookMap['chapters'][number];
const partOf = (c: Chapter): number => c.partNumber ?? 0;
const bookRef = (b: BookMap['book']) => ({ slug: b.slug, title: b.title, edition: b.edition, shortLabel: b.shortLabel });

interface Laid {
  /** Every live note in book order, and by chapter. */
  rows: LibraryNoteRow[];
  byChapter: Map<number, LibraryNoteRow[]>;
  bySlug: Map<string, LibraryNoteRow>;
  todaySlug: string | null;
}

/** Each live note as a row, with where the doctor stands in it. */
function lay(i: BookInput): Laid {
  const queued = new Map(i.plan.queue.map((t) => [t.slug, t] as const));
  const shelf = new Map(i.shelf.map((s) => [s.slug, s] as const));
  const todaySlug = todaySlugOf(i.plan, i.own);
  const rows: LibraryNoteRow[] = [];
  const byChapter = new Map<number, LibraryNoteRow[]>();
  for (const c of i.book.chapters) {
    const notes = c.topics.map((t): LibraryNoteRow => {
      const laid = queued.get(t.slug);
      const where = standing(t, laid?.minutes ?? 1, shelf.get(t.slug), todaySlug);
      return {
        slug: t.slug,
        title: t.title,
        chapter: { number: c.number, title: c.title, pages: c.pages && { from: c.pages.from, ...(c.pages.to !== null ? { to: c.pages.to } : {}) } },
        ...where,
        planWeek: i.own && where.state !== 'read' && laid && laid.day >= 0 ? Math.floor(laid.day / 7) + 1 : null,
        sections: t.sections,
        reviewedBy: t.reviewedBy,
        reviewedAt: t.reviewedAt,
        highYield: t.highYield,
        aliases: t.aliases,
        part: partOf(c),
        section: c.sectionNumber,
        metered: i.metered(t.slug),
        stoppedAt: where.minutesLeft !== null ? (shelf.get(t.slug)?.place?.stoppedAt ?? null) : null,
      };
    });
    byChapter.set(c.number, notes);
    rows.push(...notes);
  }
  return { rows, byChapter, bySlug: new Map(rows.map((r) => [r.slug, r] as const)), todaySlug };
}

/**
 * For each chapter with no live note of its own, the live note that covers it (`topic.alsoCovers`), by chapter number.
 * Import lets one note cover a chapter; should two live ones still name it, the first in book order wins.
 */
function coversOf(book: BookMap): Map<number, string> {
  const own = new Set(book.chapters.filter((c) => c.topics.length > 0).map((c) => c.number));
  const out = new Map<number, string>();
  for (const c of book.chapters) for (const t of c.topics) for (const n of t.alsoCovers) if (!own.has(n) && !out.has(n)) out.set(n, t.slug);
  return out;
}

function countsOf(chapters: readonly Chapter[], laid: Laid, covered: ReadonlyMap<number, string>): LibraryCounts {
  const notes = chapters.flatMap((c) => laid.byChapter.get(c.number) ?? []);
  const read = notes.filter((n) => n.state === 'read');
  const short = notes.filter(isShortNote);
  return {
    notes: notes.length,
    read: read.length,
    highYield: notes.filter((n) => n.highYield).length,
    highYieldRead: read.filter((n) => n.highYield).length,
    short: short.length,
    shortRead: short.filter((n) => n.state === 'read').length,
    shortHighYield: short.filter((n) => n.highYield).length,
    shortHighYieldRead: short.filter((n) => n.highYield && n.state === 'read').length,
    chapters: chapters.length,
    chaptersWithNotes: chapters.filter((c) => c.topics.length > 0 || covered.has(c.number)).length,
  };
}

/** The book's parts in order with their chapters; part 0 (title null) last, only when some chapter sits in no part. */
function partsOf(book: BookMap): Array<{ number: number; title: string | null; chapters: Chapter[] }> {
  const parts: Array<{ number: number; title: string | null; chapters: Chapter[] }> = book.parts.map((p) => ({ number: p.number, title: p.title, chapters: book.chapters.filter((c) => c.partNumber === p.number) }));
  const loose = book.chapters.filter((c) => c.partNumber === null);
  return loose.length ? [...parts, { number: 0, title: null, chapters: loose }] : parts;
}

/** Home for a subject with nothing published: no book, no counts, and (when there is one) a subject to read meanwhile. */
export function emptyHome(subject: LibraryHome['subject'], own: boolean, elsewhere: LibraryHome['elsewhere']): LibraryHome {
  const counts: LibraryCounts = { notes: 0, read: 0, highYield: 0, highYieldRead: 0, short: 0, shortRead: 0, shortHighYield: 0, shortHighYieldRead: 0, chapters: 0, chaptersWithNotes: 0 };
  return { subject, own, book: null, books: [], elsewhere, contentsHash: null, counts, continue: null, today: null, parts: [], stand: { slugs: [], first: [] } };
}

/** The unfinished note the doctor read in most recently, in one book; none when no note of it is part-read. */
function begunIn(i: BookInput, laid: Laid): LibraryNoteRow | undefined {
  const placedAt = new Map(i.shelf.map((s) => [s.slug, s.placedAt?.getTime() ?? 0] as const));
  return laid.rows.filter((n) => n.minutesLeft !== null).sort((a, b) => (placedAt.get(b.slug) ?? 0) - (placedAt.get(a.slug) ?? 0) || a.slug.localeCompare(b.slug))[0];
}

/** The subject's books, each with how much of it is read, whether it holds today's topic, and what is left of the note last left open in it. */
function booksOf(i: BookInput, here: Laid): LibraryHome['books'] {
  const read = new Set(i.shelf.filter((s) => s.finishedAt).map((s) => s.slug));
  const todaySlug = todaySlugOf(i.plan, i.own);
  return i.books.map((b) => {
    const slugs = b.chapters.flatMap((c) => c.topics.map((t) => t.slug));
    const begun = begunIn(i, b === i.book ? here : lay({ ...i, book: b }));
    return { ...bookRef(b.book), notes: slugs.length, read: slugs.filter((s) => read.has(s)).length, today: todaySlug !== null && slugs.includes(todaySlug), left: begun?.minutesLeft ?? null };
  });
}

/** The sections of the note to carry on with, their whole minutes adding up to the note's, and how much of each is read. */
function progressOf(n: LibraryNoteRow, shelf: readonly ShelfEntry[]): NonNullable<LibraryHome['continue']>['progress'] {
  const place = shelf.find((s) => s.slug === n.slug)?.place;
  if (!place) return [];
  const minutes = sectionMinutes(place.sections, place.blocks, n.minutes);
  return place.sections.map((s, i) => ({ title: s.title, minutes: minutes[i]!, read: s.read }));
}

/**
 * Home: the parts in book order with their counts; `continue` the part-read note whose place was saved last;
 * `today` and the part that holds it; and "Where you stand": the high-yield notes not started, in the order the
 * plan reaches them (then any it does not hold, in book order; book order throughout in another subject's book).
 */
export function homeFrom(i: BookInput, contentsHash: string): LibraryHome {
  const laid = lay(i);
  const covered = coversOf(i.book);
  const begun = begunIn(i, laid);
  const today = laid.todaySlug ? laid.bySlug.get(laid.todaySlug) : undefined;
  const reached = new Map(i.own ? i.plan.queue.map((t, at) => [t.slug, at] as const) : []);
  const inBook = new Map(laid.rows.map((r, at) => [r.slug, at] as const));
  const stand = laid.rows
    .filter((n) => n.highYield && n.state === 'new')
    .sort((a, b) => (reached.get(a.slug) ?? Infinity) - (reached.get(b.slug) ?? Infinity) || inBook.get(a.slug)! - inBook.get(b.slug)!);
  return {
    subject: i.subject,
    own: i.own,
    book: bookRef(i.book.book),
    books: booksOf(i, laid),
    elsewhere: null,
    contentsHash,
    counts: countsOf(i.book.chapters, laid, covered),
    continue: begun ? { ...begun, progress: progressOf(begun, i.shelf) } : null,
    today: today ? { slug: today.slug, title: today.title, part: today.part } : null,
    parts: partsOf(i.book).map((p) => ({ number: p.number, title: p.title, counts: countsOf(p.chapters, laid, covered), today: today?.part === p.number })),
    stand: { slugs: stand.map((n) => n.slug), first: stand.slice(0, 3) },
  };
}

/** The nearest note for every chapter of the book that has none (`nearestNotes`, the one rule), by chapter number. */
function nearestOf(book: BookMap): Map<number, string | null> {
  return nearestNotes(
    book.chapters.map((c) => ({ number: c.number, part: partOf(c) })),
    book.chapters.flatMap((c) => c.topics.map((t) => ({ slug: t.slug, chapter: c.number }))),
  );
}

/**
 * One part: its sections with their counts and chapter span, then every chapter in book order with its notes; a
 * chapter with none names the nearest note. Null: the book has no such part (0: no chapter sits outside the parts).
 */
export function partFrom(i: BookInput, number: number): LibraryPart | null {
  const parts = partsOf(i.book);
  const part = parts.find((p) => p.number === number);
  if (!part) return null;
  const laid = lay(i);
  const nearest = nearestOf(i.book);
  const covered = coversOf(i.book);
  const brief = (n: LibraryNoteRow) => ({ slug: n.slug, title: n.title, chapter: n.chapter.number, part: n.part, minutes: n.minutes });
  const today = laid.todaySlug ? laid.bySlug.get(laid.todaySlug) : undefined;
  const sections = (i.book.parts.find((p) => p.number === number)?.sections ?? []).flatMap((s) => {
    const chapters = part.chapters.filter((c) => c.sectionNumber === s.number);
    // A section the book names and no chapter sits in has nothing to list.
    return chapters.length ? [{ number: s.number, title: s.title, counts: countsOf(chapters, laid, covered), from: chapters[0]!.number, to: chapters[chapters.length - 1]!.number }] : [];
  });
  return {
    subject: i.subject,
    own: i.own,
    book: bookRef(i.book.book),
    number: part.number,
    title: part.title,
    counts: countsOf(part.chapters, laid, covered),
    today: today && today.part === number ? { slug: today.slug, title: today.title, section: today.section } : null,
    sections,
    chapters: part.chapters.map((c) => {
      const notes = laid.byChapter.get(c.number) ?? [];
      const by = notes.length ? undefined : laid.bySlug.get(covered.get(c.number) ?? '');
      const to = notes.length || by ? undefined : laid.bySlug.get(nearest.get(c.number) ?? '');
      return {
        number: c.number,
        title: c.title,
        pages: c.pages,
        section: c.sectionNumber,
        notes,
        coveredBy: by ? brief(by) : null,
        nearest: to ? brief(to) : null,
      };
    }),
    parts: parts.map((p) => {
      const counts = countsOf(p.chapters, laid, covered);
      return { number: p.number, title: p.title, notes: counts.notes, read: counts.read };
    }),
  };
}

/** What Find needs of the book, the same for every doctor; the service names it by its hash. */
export function contentsFrom(book: BookMap): Omit<LibraryContents, 'hash'> {
  const nearest = nearestOf(book);
  const covered = coversOf(book);
  return {
    book: bookRef(book.book),
    parts: book.parts.map((p) => ({
      number: p.number,
      title: p.title,
      sections: p.sections.flatMap((s) => {
        const chapters = book.chapters.filter((c) => c.partNumber === p.number && c.sectionNumber === s.number);
        return chapters.length ? [{ number: s.number, title: s.title, from: chapters[0]!.number, to: chapters[chapters.length - 1]!.number }] : [];
      }),
    })),
    chapters: book.chapters.map((c) => ({ number: c.number, title: c.title, part: partOf(c), section: c.sectionNumber, pages: c.pages, coveredBy: covered.get(c.number) ?? null, nearest: covered.has(c.number) ? null : (nearest.get(c.number) ?? null) })),
    notes: book.chapters.flatMap((c) => c.topics.map((t) => ({ slug: t.slug, title: t.title, chapter: c.number, aliases: t.aliases, highYield: t.highYield, checks: t.checks }))),
  };
}

/** The doctor's state, time and score in every live note of the book. */
export function statesFrom(i: BookInput): LibraryStates {
  return { notes: lay(i).rows.map((n) => ({ slug: n.slug, state: n.state, minutes: n.minutes, minutesLeft: n.minutesLeft, checksAnswered: n.checksAnswered, checksRight: n.checksRight })) };
}
