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
  const last = numbers[numbers.length - 1];
  // Four or more in a row read as a range (design pass L6); up to three stay listed.
  const first = numbers[0] ?? 0;
  const run = numbers.length >= 4 && numbers.every((n, i) => n === first + i);
  const list = run ? `${first} to ${last}` : numbers.length === 2 ? `${numbers[0]} and ${last}` : `${numbers.slice(0, -1).join(', ')} and ${last}`;
  return `Sections ${list} · ${none}`;
}

/**
 * A note row's meta line in its three runs (rule 1: ONE line, "Ch 128 · 11 min · 4 checks", the state's word first when
 * it has one; "Today" and "Continue" are drawn teal). `short`: a phone row beside its High yield tag drops "left", so the
 * line never ends in an ellipsis (design pass F2). `chip`: a phone row at the daily limit, whose clock chip takes the
 * checks' room ("Ch 405 · 14 min", R1-179 design pass L1).
 */
export function noteMetaRuns(n: LibraryNoteRow, short = false, chip = false): { ch: string; word: 'Today' | 'Continue' | 'Read' | null; rest: string } {
  const ch = `Ch ${n.chapter.number}`;
  const left = short ? '' : ' left';
  // `chip`: a phone row with the limit's clock chip (R1-179 design pass L1) drops the checks, so the line stays whole.
  if (n.state === 'read') return { ch, word: 'Read', rest: n.checksAnswered > 0 && !chip ? `${n.checksRight} of ${n.checksAnswered} right` : '' };
  if (n.state === 'today') return { ch, word: 'Today', rest: `${n.minutesLeft ?? n.minutes} min${n.minutesLeft ? left : ''}` };
  if (n.state === 'continue') return { ch, word: 'Continue', rest: `${n.minutesLeft ?? n.minutes} min${left}` };
  return { ch, word: null, rest: n.checks > 0 && !chip ? `${n.minutes} min · ${plural(n.checks, 'check')}` : `${n.minutes} min` };
}

/** The meta line as one string (what a screen reader hears, and the tests). */
export function noteMeta(n: LibraryNoteRow, short = false, chip = false): string {
  const r = noteMetaRuns(n, short, chip);
  return [r.ch, r.word, r.rest].filter(Boolean).join(' · ');
}

/** What a screen reader hears for a note row: its title, the meta line said as words, and High yield when tagged. */
export function noteLabel(n: LibraryNoteRow, tagged: boolean): string {
  return `${n.title}. ${noteMeta(n).replace(/^Ch /, 'Chapter ').replace(/ · /g, ', ')}${tagged ? ', high yield' : ''}.`;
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

/** "12 of 64 notes read · notes for 52 of 117 chapters"; a part with no notes: "2 chapters · notes on the way". */
export function partHeadLine(c: LibraryCounts): string {
  if (c.notes === 0) return `${plural(c.chapters, 'chapter')} · notes on the way`;
  const all = c.chaptersWithNotes === c.chapters ? `notes for all ${plural(c.chapters, 'chapter')}` : `notes for ${c.chaptersWithNotes} of ${plural(c.chapters, 'chapter')}`;
  return `${c.read} of ${plural(c.notes, 'note')} read · ${all}`;
}

/** The Continue card's line on Home: "7 min left · Part 9 · Ch 310". */
export function continueText(n: LibraryNoteRow): string {
  const where = [n.part > 0 ? `Part ${n.part}` : null, `Ch ${n.chapter.number}`].filter(Boolean).join(' · ');
  return n.minutesLeft !== null ? `${n.minutesLeft} min left · ${where}` : where;
}

/** "Parts 1, 3 and 18 · none to read": Home's parts a filter empties, joined into one line (rule 6). */
export function emptyParts(numbers: number[], s: Show): string {
  return emptySections(numbers, s).replace(/^Sections? /, numbers.length === 1 ? 'Part ' : 'Parts ');
}
