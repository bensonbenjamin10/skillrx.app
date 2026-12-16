import { SECTION_NOTES_PER_TOPIC_MAX, type Block, type SectionNote } from '@skillrx/contracts';
import type { MarkRow } from '../marks/markRows';
import { sectionIndexAt, type Section } from '../model';

/**
 * Typed notes on a note's sections (R1-158; boards PenMarksPhone, PenMarksPortrait, PenMarksTablet, PenStates "A typed
 * note sits beside its section"; contract `section-notes.ts`). In My marks a note is a row among the highlights, in
 * reading order by its section, after that section's marks: "Your note · <section>" over her words in the ink colour.
 * In the note it is a card at the end of its section. A note's section is a level-1 heading's block id, or '' for
 * the part before the first heading, which goes by the note's own title. Pure.
 */

/** The name a note's row and the note's tab go by in My marks. */
export const noteKey = (id: string): string => `note:${id}`;
export const isNoteKey = (key: string): boolean => key.startsWith('note:');
/** Said after the section when the note was written on an earlier version (`fits` false), as the contract has it. */
export const EARLIER = 'from an earlier version';

/** The section a note is on, among the shown sections: its index (-1 for ''), or null when the note on screen lacks it. */
function sectionAt(sections: readonly Section[], section: string): number | null {
  if (section === '') return -1;
  const i = sections.findIndex((s) => s.blockId === section);
  return i < 0 ? null : i;
}

/** The section's name: its heading's words, or the note's title before the first heading. */
const titleOf = (sections: readonly Section[], i: number, noteTitle: string): string => (i < 0 ? noteTitle : sections[i]!.title);

/** One typed note as a row of My marks. */
export function noteRow(note: SectionNote, blocks: readonly Block[], sections: readonly Section[], noteTitle: string): MarkRow {
  const i = sectionAt(sections, note.section);
  const parts = ['Your note', i === null ? null : titleOf(sections, i, noteTitle), note.fits && i !== null ? null : EARLIER].filter(Boolean);
  // A row opens its section's heading, or the note's first block for the part before the first heading.
  const block = i === null ? undefined : i < 0 ? blocks[0]?.id : sections[i]!.blockId;
  return { id: note.id, key: noteKey(note.id), rx: false, heading: parts.join(' · '), body: { kind: 'note', text: note.text, fits: note.fits && i !== null, section: note.section }, rxLine: null, opens: block ? { block } : null };
}

/** The section a row stands in, for the order: -1 before the first heading; a row that opens nothing goes last. */
function rowSection(row: MarkRow, blocks: readonly Block[], sections: readonly Section[]): number {
  if (!row.opens) return Number.MAX_SAFE_INTEGER;
  const at = blocks.findIndex((b) => b.id === row.opens!.block);
  return at < 0 ? Number.MAX_SAFE_INTEGER : sectionIndexAt(sections, at);
}

/**
 * The rows of My marks with her typed notes among them: each note after the marks of its section, notes in the
 * server's order (oldest first in a section); a note whose section the note on screen lacks goes last, after the
 * marks that open nothing. `marks`: `markRows`, already in reading order.
 */
export function withNotes(marks: readonly MarkRow[], notes: readonly SectionNote[], blocks: readonly Block[], sections: readonly Section[], noteTitle: string): MarkRow[] {
  if (notes.length === 0) return [...marks];
  const keyed = [
    ...marks.map((row, n) => ({ row, sec: rowSection(row, blocks, sections), rank: 0, n })),
    ...notes.map((note, n) => {
      const row = noteRow(note, blocks, sections, noteTitle);
      return { row, sec: row.opens ? sectionAt(sections, note.section)! : Number.MAX_SAFE_INTEGER, rank: 1, n };
    }),
  ];
  keyed.sort((x, y) => x.sec - y.sec || x.rank - y.rank || x.n - y.n);
  return keyed.map((k) => k.row);
}

/** Where the note draws a typed note: after a block (the end of its section), or at the note's head (the note opens with a heading). */
export interface NotePlaces {
  after: ReadonlyMap<string, readonly SectionNote[]>;
  top: readonly SectionNote[];
}

/**
 * Each note at the end of its section in the reading column: after the section's last shown block. A note on '' sits
 * after the last block before the first heading, or at the foot of the note's head when the note opens with a heading. A note
 * whose section is not on screen is drawn nowhere (it is in My marks).
 */
export function placeNotes(notes: readonly SectionNote[], blocks: readonly Block[], sections: readonly Section[]): NotePlaces {
  const after = new Map<string, SectionNote[]>();
  const top: SectionNote[] = [];
  const put = (id: string | undefined, n: SectionNote) => id && after.set(id, [...(after.get(id) ?? []), n]);
  for (const n of notes) {
    const i = sectionAt(sections, n.section);
    if (i === null) continue;
    const end = (sections[i + 1]?.start ?? blocks.length) - 1;
    const start = i < 0 ? 0 : sections[i]!.start;
    if (end >= start) put(blocks[end]?.id, n);
    else top.push(n);
  }
  return { after, top };
}

/** The section in view, for the field: "Note on <its title>…", and the section a new note is written on. */
export function sectionInView(sections: readonly Section[], blockIndex: number, noteTitle: string): { section: string; title: string } {
  const i = sectionIndexAt(sections, blockIndex);
  return i < 0 ? { section: '', title: noteTitle } : { section: sections[i]!.blockId, title: sections[i]!.title };
}

/** The step a change sends: the one the note holds, plus one. */
export const nextStep = (note: Pick<SectionNote, 'step'>): number => note.step + 1;

/** Said under the field when a note was not saved. */
export const NOTE_LIMIT_LINE = `This note holds ${SECTION_NOTES_PER_TOPIC_MAX} of your notes. Delete one to add another.`;
export const NOTE_FAILED_LINE = 'Couldn’t save your note. Try again.';
/** Said under the field when the server refused her words as they are (VALIDATION_FAILED): trying again will not help. */
export const NOTE_INVALID_LINE = 'This note can’t be saved as written.';
/** Said over the field when her typed notes could not be listed (the highlights may still be). */
export const NOTES_FAILED_LINE = 'Couldn’t load your typed notes.';

/** Her words as the server takes them (contract `NOTE_TEXT`): no control character but a line break or a tab. Pure. */
export const plainNote = (text: string): string => text.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, '');

/**
 * The list with `note` in it: in its own place when the list has it, else at `at` (where a deleted note stood, so an
 * Undo puts it back where it was, in the server's order), else at the end (a new note is the newest). Pure.
 */
export function placeNote(all: readonly SectionNote[], note: SectionNote, at?: number): SectionNote[] {
  const i = all.findIndex((x) => x.id === note.id);
  if (i >= 0) return all.map((x, n) => (n === i ? note : x));
  const to = at === undefined ? all.length : Math.max(0, Math.min(at, all.length));
  return [...all.slice(0, to), note, ...all.slice(to)];
}

/** One send of a new note: the id it goes by, and the words and section it was for. */
export interface NoteAttempt {
  id: string;
  text: string;
  section: string;
}

/**
 * The attempt a send goes as: the one held while her words and the section are unchanged, so a send whose answer was
 * lost and is sent again is the same call to the server (the same id, step and body), never a second note. Pure.
 */
export const attemptFor = (held: NoteAttempt | null, text: string, section: string, newId: () => string): NoteAttempt =>
  held && held.text === text && held.section === section ? held : { id: newId(), text, section };

/**
 * The send that undoes a delete: her words on the version and section she wrote them on, with the next step. The
 * server finds the heading there (not in the version on screen, which may lack the section or have new words for it),
 * so the note is back exactly as it was deleted, "from an earlier version" included. Pure.
 */
export const restoreBody = (topic: string, d: SectionNote) => ({ topic, version: d.version, section: d.section, text: d.text, step: nextStep(d) });
