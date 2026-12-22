import type { LibraryCounts, LibraryNoteRow, LibraryPart } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { partItems, runLine, sectionLine } from './part';
import { emptySections, homeEyebrow, noteMeta, partLine, SHOW_ALL } from './show';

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

  it('heads each section, joins chapters with no note into one run, and heads a chapter with two notes once', () => {
    const items = partItems(p, SHOW_ALL);
    expect(items.map((i) => i.kind)).toEqual(['section', 'note', 'run', 'note', 'section', 'chapter', 'note', 'note', 'run']);
    const run = items[2] as Extract<(typeof items)[number], { kind: 'run' }>;
    expect(runLine(run)).toBe('Ch 120–121 · no notes yet');
    const lone = items[8] as Extract<(typeof items)[number], { kind: 'run' }>;
    expect(runLine(lone)).toBe('Ch 139 · Chapter 139');
    expect(items.filter((i) => 'place' in i).map((i) => ('place' in i ? i.place : ''))).toEqual(['first', 'mid', 'last', 'first', 'mid', 'mid', 'last']);
  });

  it('under a filter hides runs and rows, and joins sections left with nothing into one line', () => {
    const items = partItems(p, { pick: 'toRead', hy: false });
    expect(items.map((i) => i.kind)).toEqual(['section', 'note', 'empty']);
    expect(items[2]).toMatchObject({ text: 'Section 2 · none to read' });
    expect(items[1]).toMatchObject({ place: 'only' });
  });
});

describe('a chapter another note covers (topic.alsoCovers)', () => {
  const by = { slug: 'febrile', title: 'The febrile patient', chapter: 122, part: 5, minutes: 10 };
  const p = part([chapter(122, null, [note('febrile', 122)]), chapter(123, null, [], by), chapter(124, null), chapter(125, null)]);

  it('is its own row, opening the covering note, and breaks the run of chapters with no note', () => {
    const items = partItems(p, SHOW_ALL);
    expect(items.map((i) => i.kind)).toEqual(['note', 'covered', 'run']);
    expect(items[1]).toMatchObject({ number: 123, title: 'Chapter 123', by, place: 'mid' });
    expect(items[2]).toMatchObject({ from: 124, to: 125 });
  });

  it('hides under a filter, as a run does', () => {
    expect(partItems(p, { pick: 'toRead', hy: false }).map((i) => i.kind)).toEqual(['note']);
  });
});

describe('the words', () => {
  it("says a part's line in each filter", () => {
    expect(partLine(counts({ notes: 31, read: 6 }), SHOW_ALL)).toBe('6 of 31 notes read');
    expect(partLine(counts({ notes: 0, chapters: 4 }), SHOW_ALL)).toBe('4 chapters · notes on the way');
    expect(partLine(counts({ notes: 9, read: 2, highYield: 9, highYieldRead: 2 }), { pick: 'toRead', hy: true })).toBe('7 high-yield to read · 2 of 9 read');
  });
  it("says Home's eyebrow", () => {
    expect(homeEyebrow("HARRISON'S 21E", 20, 20, SHOW_ALL)).toBe("HARRISON'S 21E · 20 parts");
    expect(homeEyebrow("HARRISON'S 21E", 20, 10, { pick: 'toRead', hy: true })).toBe('10 parts with high yield to read');
  });
  it("gives a note's one meta line", () => {
    expect(noteMeta(note('a', 119, { state: 'read', checksAnswered: 5, checksRight: 4 }))).toBe('Ch 119 · Read · 4 of 5 right');
    expect(noteMeta(note('a', 122))).toBe('Ch 122 · 10 min · 4 checks');
    expect(noteMeta(note('a', 130, { state: 'continue', minutesLeft: 6 }))).toBe('Ch 130 · Continue · 6 min left');
    expect(noteMeta(note('a', 128, { state: 'today', minutes: 12 }))).toBe('Ch 128 · Today · 12 min');
    // A phone row with the limit's clock chip drops the checks and the score, so the line stays whole (R1-179 L1).
    expect(noteMeta(note('a', 122), true, true)).toBe('Ch 122 · 10 min');
    expect(noteMeta(note('a', 119, { state: 'read', checksAnswered: 5, checksRight: 4 }), true, true)).toBe('Ch 119 · Read');
    expect(noteMeta(note('a', 130, { state: 'continue', minutesLeft: 6 }), true, true)).toBe('Ch 130 · Continue · 6 min');
    // Beside the High yield tag on a phone, "left" is dropped rather than cut (design pass F2).
    expect(noteMeta(note('a', 138, { state: 'continue', minutesLeft: 7 }), true)).toBe('Ch 138 · Continue · 7 min');
  });

  it('reads four or more empty sections in a row as a range, three or fewer as a list', () => {
    expect(emptySections([14, 15, 16, 17, 18, 19, 20], { pick: 'read', hy: false })).toBe('Sections 14 to 20 · none read');
    expect(emptySections([3, 4, 5], { pick: 'read', hy: false })).toBe('Sections 3, 4 and 5 · none read');
    expect(emptySections([3, 5, 6, 7], { pick: 'read', hy: false })).toBe('Sections 3, 5, 6 and 7 · none read');
  });
});

describe('a section’s count', () => {
  it('reads as progress, and a section with no notes yet says so, never “0 of 0 read”', () => {
    expect(sectionLine(counts(), SHOW_ALL)).toBe('1 of 3 read');
    expect(sectionLine(counts({ notes: 0, read: 0, highYield: 0 }), SHOW_ALL)).toBe('No notes yet');
  });
});
