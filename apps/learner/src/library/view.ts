import { formatDayMonth, type Library, type LibraryNote } from '@skillrx/contracts';

/**
 * The Library's words (boards Library*), in one place so the list, the preview and a screen reader say the same thing.
 * Every number is the server's; nothing here counts or decides.
 */

/** The India date of an instant, as "12 Dec 2026" (the reviewer signs off in India time). */
const indiaDay = (iso: string): string => formatDayMonth(new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10), true);

const pages = (p: LibraryNote['chapter']['pages']): string => (p.to === undefined || p.to === p.from ? `p ${p.from}` : `pp ${p.from}–${p.to}`);

/**
 * "Harrison's 21e · your Medicine textbook · 5 notes"; another subject's book drops "your". `short` (a phone): the
 * book and the count alone, so the line stays one line.
 */
export function headerLine(l: Library, short = false): string {
  const notes = `${l.notes} ${l.notes === 1 ? 'note' : 'notes'}`;
  if (!l.book) return l.subject.textbook;
  if (short) return `${l.subject.textbook} · ${notes}`;
  return `${l.subject.textbook} · ${l.own ? `your ${l.subject.name} textbook` : l.subject.name} · ${notes}`;
}

/** "· 1 of 2 read" beside a part's name. */
export const partCount = (p: Library['parts'][number]): string => `${p.read} of ${p.notes.length} read`;

/** Where the doctor stands in a note, as the Library and the Path both carry it (the plan's week only in the Library). */
export type Standing = Pick<LibraryNote, 'state' | 'minutes' | 'minutesLeft' | 'checks' | 'checksAnswered' | 'checksRight'> & { planWeek?: number | null };

/**
 * A row's status line, as a bold lead (teal) and the rest: "**Today** · about 12 min · 6 checks". A read note says
 * its score as the first win does, out of the checks the doctor answered ("5 of 5 checks right"), and nothing about
 * checks when they answered none.
 */
export function statusLine(n: Standing, withWeek = true): { lead: string | null; rest: string } {
  const checks = `${n.checks} ${n.checks === 1 ? 'check' : 'checks'}`;
  if (n.state === 'read') return { lead: null, rest: n.checksAnswered ? `Read · ${n.checksRight} of ${n.checksAnswered} ${n.checksAnswered === 1 ? 'check' : 'checks'} right` : 'Read' };
  const time = n.minutesLeft !== null ? `${n.minutesLeft} min left` : `about ${n.minutes} min`;
  if (n.state === 'today') return { lead: 'Today', rest: n.checks && n.minutesLeft === null ? `${time} · ${checks}` : time };
  if (n.state === 'continue') return { lead: 'Continue', rest: time };
  const week = withWeek && n.planWeek ? ` · week ${n.planWeek}` : '';
  return { lead: null, rest: `About ${n.minutes} min${n.checks ? ` · ${checks}` : ''}${week}` };
}

/** "Ch 126 · pp 1008–1020". */
export const chapterLine = (n: LibraryNote): string => `Ch ${n.chapter.number} · ${pages(n.chapter.pages)}`;

/** A subject opened while the doctor's own has no notes yet: the line that says so, beside the way back. */
export const meanwhileLine = (subject: string): string => `You’re in ${subject} while your own subject’s notes are written.`;
export const BACK_TO_OWN = 'Back to your subject';

/** What a screen reader hears for a row: the title, where the doctor stands, the chapter. */
export function rowLabel(n: LibraryNote): string {
  const s = statusLine(n);
  return `${n.title}. ${s.lead ? `${s.lead}, ` : ''}${s.rest.replace(/ · /g, ', ')}. Chapter ${n.chapter.number}.`;
}

/** The Continue card's second line: "7 min left · Harrison's 21e, ch 310". */
export function continueLine(n: LibraryNote, l: Library): string {
  const where = `${l.subject.textbook}, ch ${n.chapter.number}`;
  return n.minutesLeft !== null ? `${n.minutesLeft} min left · ${where}` : where;
}

export const findNote = (l: Library, slug: string | null): LibraryNote | null =>
  slug === null ? null : (l.parts.flatMap((p) => p.notes).find((n) => n.slug === slug) ?? null);

/** The part a note sits in (null when its chapter has none). */
export const partOf = (l: Library, slug: string): string | null => l.parts.find((p) => p.notes.some((n) => n.slug === slug))?.title ?? null;

/**
 * The note the preview pane opens on (two columns): today's topic, else the one to carry on with, else the first not
 * yet read, else the first.
 */
export function firstPreview(l: Library): string | null {
  const all = l.parts.flatMap((p) => p.notes);
  return (all.find((n) => n.state === 'today') ?? all.find((n) => n.slug === l.continue) ?? all.find((n) => n.state !== 'read') ?? all[0])?.slug ?? null;
}

/** The preview pane's lines for one note (board "Library, tablet"). */
export function previewOf(n: LibraryNote, part: string | null): { kicker: string; meta: string; reviewed: string | null; rx: string | null; action: string } {
  // The week of the plan is the list's to say; the pane is about the note.
  const s = statusLine(n, false);
  const reviewed = n.reviewedBy ? `Reviewed by ${n.reviewedBy}${n.reviewedAt ? ` · ${indiaDay(n.reviewedAt)}` : ''}` : null;
  return {
    kicker: `${part ? `${part} · ` : ''}${chapterLine(n)}`,
    meta: `Note · ${s.rest.charAt(0).toLowerCase()}${s.rest.slice(1)}`,
    reviewed,
    rx: n.state === 'today' ? 'Today’s topic in your path, so reading it counts for today.' : null,
    action: n.state === 'read' ? 'Read again' : n.minutesLeft !== null ? 'Continue reading' : 'Start the topic',
  };
}

/** No notes are published for the doctor's subject yet (board "No notes in your subject yet"). */
export function comingCopy(l: Pick<Library, 'subject' | 'elsewhere'>): { title: string; body: string; action: string | null } {
  const meanwhile = l.elsewhere ? ` ${l.elsewhere.name} notes are open to you meanwhile.` : '';
  return {
    title: 'Your notes are on the way',
    body: `Notes for ${l.subject.name}, ${l.subject.textbook}, are being written and reviewed.${meanwhile}`,
    action: l.elsewhere ? `Open ${l.elsewhere.name}` : null,
  };
}

/** The book's chapter as printed, in the preview and the reader's first screen (rule 3): "From the book: Ch 128 · Infective Endocarditis · pp 1022–1033". */
export const bookLine = (n: LibraryNote): string => `From the book: Ch ${n.chapter.number} · ${n.chapter.title} · ${pages(n.chapter.pages)}`;
