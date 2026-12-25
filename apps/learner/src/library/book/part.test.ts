import type { LibraryCounts, LibraryNoteRow, LibraryPart } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { partItems, runLine, sectionLine } from './part';
import { homeLine, noteLabel, partLine, partSpoken, partTally, rowWords, SHOW_ALL, titleParts, type Show } from './show';

const TO_READ: Show = { pick: 'toRead', hy: false, short: false };
const counts = (o: Partial<LibraryCounts> = {}): LibraryCounts => ({ notes: 3, read: 1, highYield: 2, highYieldRead: 0, short: 1, shortRead: 0, shortHighYield: 1, shortHighYieldRead: 0, chapters: 6, chaptersWithNotes: 3, ...o });
const note = (slug: string, chapter: number, o: Partial<LibraryNoteRow> = {}): LibraryNoteRow => ({
  slug,
  title: slug,
  chapter: { number: chapter, title: `Chapter ${chapter}`, pages: { from: 1, to: 2 } } as LibraryNoteRow['chapter'],
  state: 'new',
  minutes: 10,
  minutesLeft: null,
  planWeek: 1,
  checks: 4,
  checksAnswered: 0,
  checksRight: 0,
  stoppedAt: null,
  sections: [],
  reviewedBy: 'x',
  reviewedAt: null,
  highYield: false,
  aliases: [],
  part: 5,
  section: 1,
  metered: true,
  ...o,
});
const chapter = (number: number, section: number | null, notes: LibraryNoteRow[] = [], coveredBy: LibraryPart['chapters'][number]['coveredBy'] = null) => ({ number, title: `Chapter ${number}`, pages: { from: number, to: number }, section, notes, coveredBy, nearest: null });

const part = (chapters: LibraryPart['chapters'], sections: LibraryPart['sections'] = []): LibraryPart =>
  ({ subject: { id: 's', name: 'Medicine', textbook: 'H' }, own: true, book: { slug: 'b', title: 'B', edition: 'e', shortLabel: "Harrison's 21e" }, number: 5, title: 'Infectious Diseases', counts: counts(), today: null, sections, chapters, parts: [] }) as LibraryPart;

describe('a part as one list (boards LibPart*, LibStates)', () => {
  const p = part(
    [
      chapter(119, 1, [note('approach', 119, { state: 'read', checksAnswered: 5, checksRight: 4 })]),
      chapter(120, 1),
      chapter(121, 1),
      chapter(122, 1, [note('febrile', 122, { highYield: true })]),
      chapter(126, 2, [note('cap', 126, { section: 2, state: 'read' }), note('hap', 126, { section: 2, state: 'read' })]),
      chapter(139, 2),
    ],
    [
      { number: 1, title: 'Basic Considerations', counts: counts(), from: 119, to: 122 },
      { number: 2, title: 'Clinical Syndromes', counts: counts({ notes: 2, read: 2 }), from: 126, to: 139 },
    ],
  );

  it('heads each section, and joins chapters with no note into one run', () => {
    const items = partItems(p, SHOW_ALL);
    expect(items.map((i) => i.kind)).toEqual(['section', 'note', 'run', 'note', 'section', 'note', 'note', 'run']);
    const run = items[2] as Extract<(typeof items)[number], { kind: 'run' }>;
    expect(runLine(run)).toBe('Ch 120–121 · no notes yet');
    const lone = items[7] as Extract<(typeof items)[number], { kind: 'run' }>;
    expect(runLine(lone)).toBe('Ch 139 · Chapter 139');
  });

  it('under a filter hides runs, rows that do not match and sections left with nothing', () => {
    const items = partItems(p, TO_READ);
    expect(items.map((i) => i.kind)).toEqual(['section', 'note']);
    expect(items[0]).toMatchObject({ title: 'Basic Considerations', line: '2 notes' });
  });
});

describe('a chapter another note covers (topic.alsoCovers)', () => {
  const by = { slug: 'febrile', title: 'The febrile patient', chapter: 122, part: 5, minutes: 10 };
  const p = part([chapter(122, null, [note('febrile', 122)]), chapter(123, null, [], by), chapter(124, null), chapter(125, null)]);

  it('is its own row, opening the covering note, and breaks the run of chapters with no note', () => {
    const items = partItems(p, SHOW_ALL);
    expect(items.map((i) => i.kind)).toEqual(['note', 'covered', 'run']);
    expect(items[1]).toMatchObject({ number: 123, title: 'Chapter 123', by });
    expect(items[2]).toMatchObject({ from: 124, to: 125 });
  });

  it('hides under a filter, as a run does', () => {
    expect(partItems(p, TO_READ).map((i) => i.kind)).toEqual(['note']);
  });
});

describe('the words', () => {
  it("says a part's line", () => {
    expect(partLine(5, counts({ notes: 31, read: 6 }))).toBe('Part 5, 6 of 31 read');
    expect(partLine(5, counts({ notes: 31, read: 6 }), true)).toBe('6 of 31 read');
    expect(partLine(5, counts({ notes: 0 }), true)).toBe('Notes on the way');
    expect(partLine(0, counts({ notes: 9, read: 0 }))).toBe('0 of 9 read');
  });
  it("counts a part's row: read of all once begun, else how many, else what the filter leaves", () => {
    expect(partTally(counts({ notes: 118, read: 2 }), SHOW_ALL)).toEqual({ text: '2 of 118', begun: true });
    expect(partTally(counts({ notes: 60, read: 0 }), SHOW_ALL)).toEqual({ text: '60', begun: false });
    expect(partTally(counts({ notes: 0, read: 0 }), SHOW_ALL)).toEqual({ text: 'On the way', begun: false });
    expect(partTally(counts({ notes: 9, read: 2 }), TO_READ)).toEqual({ text: '7', begun: false });
    expect(partSpoken(counts({ short: 4, shortRead: 1 }), { pick: 'toRead', hy: false, short: true })).toBe('3 notes to read, up to 15 minutes');
    expect(partSpoken(counts({ notes: 1, read: 0 }), SHOW_ALL)).toBe('0 of 1 note read');
  });
  it('combines High yield and Up to 15 min', () => {
    expect(homeLine(counts({ shortHighYield: 1, shortHighYieldRead: 0 }), 1, { pick: 'all', hy: true, short: true })).toBe('1 note, 1 part');
    expect(homeLine(counts({ short: 106 }), 14, { ...SHOW_ALL, short: true })).toBe('106 notes, 14 parts');
  });
  it('splits a title at its colon: the topic, then what it covers', () => {
    expect(titleParts('Osteomyelitis: haematogenous, vertebral')).toEqual({ name: 'Osteomyelitis', about: 'Haematogenous, vertebral' });
    expect(titleParts('Fever of unknown origin')).toEqual({ name: 'Fever of unknown origin', about: null });
  });
  it("gives a note's row: the topic, one line under it, and the time left", () => {
    expect(rowWords(note('Osteomyelitis: vertebral', 126))).toEqual({ name: 'Osteomyelitis', under: 'Vertebral', time: '10 min', today: false });
    expect(rowWords(note('Endocarditis', 128, { state: 'continue', minutesLeft: 7, stoppedAt: 'Diagnosis' }))).toEqual({ name: 'Endocarditis', under: 'You stopped at: Diagnosis', time: '7 min left', today: false });
    expect(rowWords(note('Fever', 122, { state: 'read', checksAnswered: 5, checksRight: 4 }))).toEqual({ name: 'Fever', under: 'Read, 4 of 5 checks right', time: null, today: false });
    expect(rowWords(note('Fever: causes', 122, { state: 'read' })).under).toBe('Read');
    expect(rowWords(note('Fever', 122, { state: 'today' })).today).toBe(true);
  });
  it('reads a row to a screen reader, its whole title first', () => {
    expect(noteLabel(note('Osteomyelitis: vertebral', 126))).toBe('Osteomyelitis: vertebral. 10 min. Chapter 126.');
    expect(noteLabel(note('Endocarditis', 128, { state: 'continue', minutesLeft: 7, stoppedAt: 'Diagnosis' }))).toBe('Endocarditis. You stopped at: Diagnosis. 7 min left. Chapter 128.');
  });
});

describe('a section’s count', () => {
  it('is its notes, or how many the filter leaves; one with none yet says so', () => {
    expect(sectionLine(counts(), SHOW_ALL)).toBe('3 notes');
    expect(sectionLine(counts({ notes: 2, read: 1 }), TO_READ)).toBe('1 note');
    expect(sectionLine(counts({ notes: 0, read: 0, highYield: 0 }), SHOW_ALL)).toBe('No notes yet');
  });
});
