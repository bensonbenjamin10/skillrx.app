import { formatDayMonth, type Library, type LibraryNote } from '@skillrx/contracts';

/**
 * The Library's words (boards Library*), in one place so the list, the preview and a screen reader say the same thing.
 * Every number is the server's; nothing here counts or decides.
 */

/** The India date of an instant, as "12 Dec 2026" (the reviewer signs off in India time). */
const indiaDay = (iso: string): string => formatDayMonth(new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10), true);

/** Null where the server sends none: the book's pages are not checked against the print. */
const pages = (p: LibraryNote['chapter']['pages']): string | null => (!p ? null : p.to === undefined || p.to === p.from ? `p ${p.from}` : `pp ${p.from}–${p.to}`);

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

/** A subject opened while the doctor's own has no notes yet: the line that says so, beside the way back. */
export const meanwhileLine = (subject: string): string => `You’re in ${subject} while your own subject’s notes are written.`;
export const BACK_TO_OWN = 'Back to your subject';

/** "Reviewed by Dr K · 12 Dec 2026"; null for a note with no named reviewer yet. */
export const reviewedLine = (n: Pick<LibraryNote, 'reviewedBy' | 'reviewedAt'>): string | null => (n.reviewedBy ? `Reviewed by ${n.reviewedBy}${n.reviewedAt ? ` · ${indiaDay(n.reviewedAt)}` : ''}` : null);

/** No notes are published for the doctor's subject yet (board "No notes in your subject yet"). */
export function comingCopy(l: Pick<Library, 'subject' | 'elsewhere'>): { title: string; body: string; action: string | null } {
  const meanwhile = l.elsewhere ? ` ${l.elsewhere.name} notes are open to you meanwhile.` : '';
  return {
    title: 'Your notes are on the way',
    body: `Notes for ${l.subject.name}, ${l.subject.textbook}, are being written and reviewed.${meanwhile}`,
    action: l.elsewhere ? `Open ${l.elsewhere.name}` : null,
  };
}

/** The book's chapter as printed, in the preview and the reader's first screen (rule 3): "From the book: Ch 128 · Infective Endocarditis · pp 1022–1033", without the pages where the book's are not verified. */
export const bookLine = (n: LibraryNote): string => `From the book: ${[`Ch ${n.chapter.number}`, n.chapter.title, pages(n.chapter.pages)].filter(Boolean).join(' · ')}`;
