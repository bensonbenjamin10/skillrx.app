import type { LibraryCounts, LibraryNoteRow, NoteState } from '@skillrx/contracts';

/**
 * Show: All · To read · Read, plus High yield (boards LibHome*, LibPart*, rule 6). To read includes notes begun. High
 * yield combines with either. The same choice on Home (the parts re-count) and in a part (rows that do not match hide;
 * runs of chapters with no note hide under a filter; sections with nothing join one line). Every count is the server's.
 */
export type ShowPick = 'all' | 'toRead' | 'read';
export interface Show {
  pick: ShowPick;
  hy: boolean;
}
export const SHOW_ALL: Show = { pick: 'all', hy: false };
export const filtered = (s: Show): boolean => s.pick !== 'all' || s.hy;

const isRead = (state: NoteState) => state === 'read';

/** Whether a note's row shows under this choice. */
export function shows(s: Show, row: { state: NoteState; highYield: boolean }): boolean {
  if (s.hy && !row.highYield) return false;
  return s.pick === 'all' ? true : s.pick === 'read' ? isRead(row.state) : !isRead(row.state);
}

/** How many notes a count holds under this choice. */
export function countOf(c: LibraryCounts, s: Show): number {
  const notes = s.hy ? c.highYield : c.notes;
  const read = s.hy ? c.highYieldRead : c.read;
  return s.pick === 'all' ? notes : s.pick === 'read' ? read : notes - read;
}

/** The chip's count (tablet and web; a phone shows none so the four fit). */
export function chipCounts(c: LibraryCounts): { all: number; toRead: number; read: number; highYield: number } {
  return { all: c.notes, toRead: c.notes - c.read, read: c.read, highYield: c.highYield };
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A part row's line on Home (boards LibHomePhone, LibHomeHighYieldPhone, LibStates "A part row's kinds"). */
export function partLine(c: LibraryCounts, s: Show): string {
  if (c.notes === 0) return `${plural(c.chapters, 'chapter')} · notes on the way`;
  if (!filtered(s)) return `${c.read} of ${plural(c.notes, 'note')} read`;
  const what = s.hy ? 'high-yield ' : '';
  const n = countOf(c, s);
  const head = s.pick === 'read' ? `${n} ${what}read` : `${n} ${what}to read`;
  // The part's own progress follows, in the filter's terms (High yield: of its high-yield notes).
  const of = s.hy ? `${c.highYieldRead} of ${c.highYield} read` : `${c.read} of ${c.notes} read`;
  return s.pick === 'all' ? `${c.highYield} high-yield · ${of}` : `${head} · ${of}`;
}

/** The bar under a part row: none until a note is read (rule 2). */
export const partBar = (c: LibraryCounts, s: Show): number | null => {
  const notes = s.hy ? c.highYield : c.notes;
  const read = s.hy ? c.highYieldRead : c.read;
  return read > 0 && notes > 0 ? read / notes : null;
};

/** The eyebrow over Home's parts ("HARRISON'S 21E · 20 PARTS", "10 PARTS WITH HIGH YIELD TO READ"). */
export function homeEyebrow(book: string, parts: number, matching: number, s: Show): string {
  if (!filtered(s)) return `${book} · ${plural(parts, 'part')}`;
  const what = s.hy ? (s.pick === 'all' ? 'high yield' : s.pick === 'read' ? 'high yield read' : 'high yield to read') : s.pick === 'read' ? 'notes read' : 'notes to read';
  return `${plural(matching, 'part')} with ${what}`;
}

/** The line at the eyebrow's right ("41 of 214 read", "39 to read"). */
export function homeTally(c: LibraryCounts, s: Show): string {
  if (!filtered(s)) return `${c.read} of ${c.notes} read`;
  const n = countOf(c, s);
  return s.pick === 'read' ? `${n} read` : s.pick === 'toRead' ? `${n} to read` : `${n} high yield`;
}

/** The chip shown in a part's compact head while a filter is on ("High yield · to read"). */
export function showLabel(s: Show): string {
  const pick = s.pick === 'toRead' ? 'to read' : s.pick === 'read' ? 'read' : '';
  if (s.hy) return pick ? `High yield · ${pick}` : 'High yield';
  return pick ? pick.charAt(0).toUpperCase() + pick.slice(1) : 'All';
}

/** "Sections 3 and 4 · none to read" for a run of sections a filter empties. */
export function emptySections(numbers: number[], s: Show): string {
  const none = s.pick === 'read' ? 'none read' : s.pick === 'toRead' ? 'none to read' : 'no high yield';
  if (numbers.length === 1) return `Section ${numbers[0]} · ${none}`;
  const list = numbers.length === 2 ? `${numbers[0]} and ${numbers[1]}` : `${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1]}`;
  return `Sections ${list} · ${none}`;
}

/** A note row's meta line (rule 1: ONE line, "Ch 128 · 11 min · 4 checks", the state's word first when it has one). */
export function noteMeta(n: LibraryNoteRow): string {
  const ch = `Ch ${n.chapter.number}`;
  if (n.state === 'read') return n.checksAnswered > 0 ? `${ch} · Read · ${n.checksRight} of ${n.checksAnswered} right` : `${ch} · Read`;
  if (n.state === 'today') return `${ch} · Today · ${n.minutesLeft ?? n.minutes} min${n.minutesLeft ? ' left' : ''}`;
  if (n.state === 'continue') return `${ch} · Continue · ${n.minutesLeft ?? n.minutes} min left`;
  return n.checks > 0 ? `${ch} · ${n.minutes} min · ${plural(n.checks, 'check')}` : `${ch} · ${n.minutes} min`;
}
