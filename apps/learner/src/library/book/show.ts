import { isShortNote, type LibraryCounts, type LibraryNoteRow, type NoteState } from '@skillrx/contracts';

/**
 * Show: All, To read or Read, and High yield and Up to 15 min, which combine with each other and with any of the three
 * (ADR-0035 §3; boards Main, LibraryPhoneShort, PartPhoneShort). To read includes notes begun. The same choice on Home
 * (the parts re-count, and those with none hide) and in a part (rows that do not match hide). Every count is the server's.
 */
export type ShowPick = 'all' | 'toRead' | 'read';
export interface Show {
  pick: ShowPick;
  hy: boolean;
  /** "Up to 15 min": by the time left in a note begun, else by its length (`isShortNote`). */
  short: boolean;
}
export const SHOW_ALL: Show = { pick: 'all', hy: false, short: false };
export const filtered = (s: Show): boolean => s.pick !== 'all' || s.hy || s.short;

const isRead = (state: NoteState) => state === 'read';

/** Whether a note's row shows under this choice. */
export function shows(s: Show, row: { state: NoteState; highYield: boolean; minutes: number; minutesLeft: number | null }): boolean {
  if ((s.hy && !row.highYield) || (s.short && !isShortNote(row))) return false;
  return s.pick === 'all' ? true : s.pick === 'read' ? isRead(row.state) : !isRead(row.state);
}

/** The notes the two filters leave, and how many of them are read. */
function within(c: LibraryCounts, s: Pick<Show, 'hy' | 'short'>): { notes: number; read: number } {
  if (s.hy && s.short) return { notes: c.shortHighYield, read: c.shortHighYieldRead };
  if (s.short) return { notes: c.short, read: c.shortRead };
  return s.hy ? { notes: c.highYield, read: c.highYieldRead } : { notes: c.notes, read: c.read };
}

/** How many notes a count holds under this choice. */
export function countOf(c: LibraryCounts, s: Show): number {
  const { notes, read } = within(c, s);
  return s.pick === 'all' ? notes : s.pick === 'read' ? read : notes - read;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A part row's count (board Main): "2 of 118" once a note is read (`begun`), else how many there are; under a filter how many it leaves. */
export function partTally(c: LibraryCounts, s: Show): { text: string; begun: boolean } {
  if (filtered(s)) return { text: `${countOf(c, s)}`, begun: false };
  return c.read > 0 ? { text: `${c.read} of ${c.notes}`, begun: true } : { text: c.notes > 0 ? `${c.notes}` : 'On the way', begun: false };
}

/** A part row's count in words, for a screen reader. */
export function partSpoken(c: LibraryCounts, s: Show): string {
  if (c.notes === 0) return 'notes on the way';
  return filtered(s) ? `${plural(countOf(c, s), 'note')} ${showWords(s)}` : `${c.read} of ${plural(c.notes, 'note')} read`;
}

/** A choice in words: "to read, high yield, up to 15 minutes". */
export const showWords = (s: Show): string => [s.pick === 'toRead' ? 'to read' : s.pick === 'read' ? 'read' : null, s.hy ? 'high yield' : null, s.short ? 'up to 15 minutes' : null].filter(Boolean).join(', ');

/** The line over Home's parts while a filter is on: "106 notes, 14 parts" (board LibraryPhoneShort). */
export const homeLine = (c: LibraryCounts, parts: number, s: Show): string => `${plural(countOf(c, s), 'note')}, ${plural(parts, 'part')}`;

/** Under a part's name: "Part 5, 2 of 118 read" (board PartPhone); `bare` leaves its number out, where the parts stand beside it. */
export const partLine = (n: number, c: LibraryCounts, bare = false): string => [!bare && n > 0 ? `Part ${n}` : null, c.notes > 0 ? `${c.read} of ${c.notes} read` : 'notes on the way'].filter(Boolean).join(', ').replace(/^n/, 'N');

/**
 * Our note titles say the topic, then after a colon what it covers ("Osteomyelitis: haematogenous, vertebral and
 * diabetic foot"). A row leads with the topic and sets the rest under it in a quieter line (board PartPhone).
 */
export function titleParts(title: string): { name: string; about: string | null } {
  const at = title.indexOf(': ');
  if (at < 1) return { name: title, about: null };
  const rest = title.slice(at + 2).trim();
  return { name: title.slice(0, at), about: rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : null };
}

/**
 * A note's row in its parts (boards PartPhone, PartPhoneShort). `under`: where she stopped, how her checks went, or what
 * the note covers. `time`: what is left of a note begun, else its length; none for one read, which carries a tick.
 */
export interface RowWords {
  name: string;
  under: string | null;
  time: string | null;
  today: boolean;
}
export function rowWords(n: LibraryNoteRow): RowWords {
  const { name, about } = titleParts(n.title);
  if (n.state === 'read') return { name, under: n.checksAnswered > 0 ? `Read, ${n.checksRight} of ${plural(n.checksAnswered, 'check')} right` : 'Read', time: null, today: false };
  const time = n.minutesLeft !== null ? `${n.minutesLeft} min left` : `${n.minutes} min`;
  const under = n.stoppedAt ? `You stopped at: ${n.stoppedAt}` : about;
  return { name, under, time, today: n.state === 'today' };
}

/** What a screen reader hears for a note row: all of its title, where she stands, its time and the book's chapter. */
export function noteLabel(n: LibraryNoteRow): string {
  const w = rowWords(n);
  const stand = n.state === 'read' || n.stoppedAt ? w.under : null;
  return `${[n.title.replace(/[.?!]$/, ''), w.today ? 'Today' : null, stand, w.time].filter(Boolean).join('. ')}. Chapter ${n.chapter.number}.`;
}

const pagesOf = (p: { from: number; to: number | null }): string => (p.to === p.from ? `p ${p.from}` : p.to === null ? `pp ${p.from}–` : `pp ${p.from}–${p.to}`);

/** "Part 5 · Section 2 · Ch 139 · pp 1110–1116" over a chapter's card (part 0 and a part with no sections say less). */
export function chapterKicker(part: number, c: { number: number; section: number | null; pages: { from: number; to: number | null } }): string {
  return [part > 0 ? `Part ${part}` : null, c.section !== null ? `Section ${c.section}` : null, `Ch ${c.number}`, pagesOf(c.pages)].filter(Boolean).join(' · ');
}

/** "Ch 138, the chapter before · about 12 min". */
export function nearestLine(chapter: number, n: { chapter: number; minutes: number }): string {
  const where = n.chapter === chapter - 1 ? `Ch ${n.chapter}, the chapter before` : n.chapter === chapter + 1 ? `Ch ${n.chapter}, the chapter after` : `Ch ${n.chapter}`;
  return `${where} · about ${n.minutes} min`;
}

/** A part's printed name; part 0 is the chapters that sit in no part. */
export const partTitle = (p: { title: string | null }): string => p.title ?? 'Other chapters';
