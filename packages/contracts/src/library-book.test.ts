import { describe, expect, it } from 'vitest';
import { canonicalLibraryContents, isShortNote, LibraryCounts, LibraryHome, LibraryNoteRow, LibraryPart, LibraryPartParams, LibraryStates, libraryBookRoutes } from './library-book';
import { contents21e, contentsOf, NOTES, type RawContents } from './fixtures/library-21e';
import { fillPath } from './route';
import { routes } from './index';

const subject = { id: 'medicine', name: 'Medicine', textbook: "Harrison's" };
const book = contents21e.book;
const counts = (notes: number, read: number, chapters: number, withNotes: number) => ({ notes, read, highYield: notes, highYieldRead: read, short: notes, shortRead: read, shortHighYield: notes, shortHighYieldRead: read, chapters, chaptersWithNotes: withNotes });

/** A note row as a part lists it (the boards' "Acute kidney injury", part-read). */
const row = (over: Partial<LibraryNoteRow> = {}): LibraryNoteRow => ({
  slug: 'acute-kidney-injury',
  title: 'Acute kidney injury',
  chapter: { number: 310, title: 'Acute Kidney Injury', pages: { from: 2296, to: 2308 } },
  state: 'continue',
  minutes: 11,
  minutesLeft: 7,
  planWeek: 3,
  checks: 4,
  checksAnswered: 2,
  checksRight: 1,
  sections: ['Definition', 'Causes'],
  reviewedBy: 'Dr A',
  reviewedAt: '2026-12-10T00:00:00.000Z',
  highYield: true,
  aliases: ['AKI'],
  part: 9,
  section: null,
  metered: true,
  stoppedAt: 'Causes',
  ...over,
});

describe('the four answers of the full-book Library', () => {
  it('Home: the parts with their counts, Continue, Today’s part and where the doctor stands', () => {
    const home = LibraryHome.parse({
      subject,
      own: true,
      book,
      elsewhere: null,
      contentsHash: 'a'.repeat(64),
      counts: counts(11, 2, 492, 10),
      continue: { ...row(), progress: [{ title: 'Definition', minutes: 4, read: 1 }, { title: 'Causes', minutes: 7, read: 0 }] },
      today: { slug: 'infective-endocarditis', title: 'Infective endocarditis', part: 5 },
      parts: [
        { number: 5, title: 'Infectious Diseases', counts: counts(7, 1, 117, 6), today: true },
        { number: 9, title: 'Disorders of the Kidney and Urinary Tract', counts: counts(1, 0, 11, 1), today: false },
        { number: 0, title: null, counts: counts(0, 0, 3, 0), today: false },
      ],
      stand: { slugs: ['septic-arthritis', 'acute-meningitis'], first: [row({ slug: 'septic-arthritis', state: 'new', minutesLeft: null })] },
    });
    expect(home.parts[0]!.counts.notes - home.parts[0]!.counts.read).toBe(6); // "To read"
  });

  it('Home for a subject with nothing published: no book, no hash, somewhere else to read', () => {
    LibraryHome.parse({
      subject,
      own: true,
      book: null,
      elsewhere: { id: 'medicine', name: 'Medicine', notes: 7 },
      contentsHash: null,
      counts: counts(0, 0, 0, 0),
      continue: null,
      today: null,
      parts: [],
      stand: { slugs: [], first: [] },
    });
  });

  it('a part: sections, every chapter with or without notes, the nearest note, the switcher’s counts', () => {
    const part = LibraryPart.parse({
      subject,
      own: true,
      book,
      number: 9,
      title: 'Disorders of the Kidney and Urinary Tract',
      counts: counts(1, 0, 11, 1),
      today: null,
      sections: [],
      chapters: [
        { number: 309, title: 'Cell Biology and Physiology of the Kidney', pages: { from: 2287, to: 2295 }, section: null, notes: [], nearest: { slug: 'acute-kidney-injury', title: 'Acute kidney injury', chapter: 310, part: 9, minutes: 11 } },
        { number: 310, title: 'Acute Kidney Injury', pages: { from: 2296, to: 2308 }, section: null, notes: [row()], nearest: null },
      ],
      parts: [{ number: 5, title: 'Infectious Diseases', notes: 7, read: 1 }, { number: 9, title: 'Disorders of the Kidney and Urinary Tract', notes: 1, read: 0 }],
    });
    expect(part.number).toBe(9);
    // A part with sections, and the book's last chapter with no known last page.
    LibraryPart.parse({
      ...part,
      number: 20,
      sections: [{ number: 1, title: 'One', counts: counts(0, 0, 1, 0), from: 492, to: 492 }],
      chapters: [{ number: 492, title: 'Last', pages: { from: 3851, to: null }, section: 1, notes: [], nearest: null }],
    });
    expect(LibraryPart.safeParse({ ...part, chapters: [{ ...part.chapters[0], pages: { from: 10, to: 9 } }] }).success).toBe(false);
  });

  it('the doctor’s states carry the score a read note shows in Find', () => {
    LibraryStates.parse({ notes: [{ slug: 'acute-kidney-injury', state: 'read', minutes: 11, minutesLeft: null, checksAnswered: 5, checksRight: 4 }] });
    expect(LibraryStates.safeParse({ notes: [{ slug: 'x', state: 'read', minutes: 11, minutesLeft: null }] }).success).toBe(false);
  });
});

describe('what ADR-0035 adds to a row and the counts', () => {
  it('"Up to 15 min" goes by the time left in a note begun, else its length', () => {
    expect(isShortNote({ minutes: 28, minutesLeft: 15 })).toBe(true);
    expect(isShortNote({ minutes: 15, minutesLeft: null })).toBe(true);
    expect(isShortNote({ minutes: 16, minutesLeft: null })).toBe(false);
  });
  it('an older server’s answer still parses: no short counts, no section stopped at', () => {
    const { stoppedAt: _s, ...older } = row();
    expect(LibraryNoteRow.parse(older).stoppedAt).toBeNull();
    expect(LibraryCounts.parse({ notes: 1, read: 0, highYield: 1, highYieldRead: 0, chapters: 1, chaptersWithNotes: 1 }).short).toBe(0);
  });
});

describe('whether a row is metered (R1-186)', () => {
  it('carries billing’s answer either way, and reads a reply without it as metered', () => {
    expect(LibraryNoteRow.parse(row({ metered: false })).metered).toBe(false);
    expect(LibraryNoteRow.parse(row()).metered).toBe(true);
    // An older server sends no `metered`: the row still parses, as metered (the app never promises free reading).
    const { metered: _metered, ...older } = row({ metered: false });
    expect(LibraryNoteRow.parse(older).metered).toBe(true);
    expect(LibraryNoteRow.safeParse({ ...row(), metered: 'no' }).success).toBe(false);
  });
});

describe('the contents the app keeps', () => {
  it('are refused when they could not be the book: numbers that do not rise, a slug twice, a note with no chapter, notes out of order, a missing last page mid-book', () => {
    const broken = (edit: (raw: RawContents) => void): string[] => {
      try {
        contentsOf(NOTES, undefined, edit);
        return [];
      } catch (e) {
        return (e as { issues: Array<{ message: string }> }).issues.map((i) => i.message);
      }
    };
    expect(broken(() => undefined)).toEqual([]);
    expect(broken((r) => r.chapters.splice(5, 0, { ...r.chapters[4]! }))).toContain('chapter numbers rise through the book');
    expect(broken((r) => r.notes.push({ ...r.notes[r.notes.length - 1]! }))).toEqual(['"diabetic-ketoacidosis" is listed twice']);
    expect(broken((r) => (r.notes[0]!.chapter = 999))).toEqual(['chapter 999 is not among the chapters']);
    expect(broken((r) => r.notes.reverse())).toContain('notes are in book order');
    expect(broken((r) => (r.chapters[42]!.pages!.to = null))).toEqual(['only the last chapter may have no last page']);
  });

  it('are named by a hash of everything in them but the hash', () => {
    const a = canonicalLibraryContents(contents21e);
    expect(a).toBe(canonicalLibraryContents({ ...contents21e, hash: 'something else' }));
    expect(a.startsWith('{"book":{')).toBe(true);
    expect(a).not.toContain('"hash"');
    const renamed = contentsOf(NOTES.map((n) => (n.slug === 'acute-kidney-injury' ? { ...n, aliases: ['AKI'] } : n)));
    expect(canonicalLibraryContents(renamed)).not.toBe(a);
    const oneMore = contentsOf([...NOTES, { slug: 'zz', title: 'Zz', chapter: 492 }]);
    expect(canonicalLibraryContents(oneMore)).not.toBe(a);
  });
});

describe('the routes of the full-book Library', () => {
  it('are among the path context’s routes, beside the old pair, with the subject and the part in the path', () => {
    for (const [name, r] of Object.entries(libraryBookRoutes)) expect(routes.path[name as keyof typeof libraryBookRoutes]).toBe(r);
    expect(routes.path.library.path).toBe('/v1/library');
    expect(fillPath(libraryBookRoutes.libraryPart.path, { subject: 'own', number: 5 })).toBe('/v1/library/subjects/own/parts/5');
  });

  it('a part number in the path is digits only: one address for one part', () => {
    expect(LibraryPartParams.parse({ subject: 'own', number: '5' })).toEqual({ subject: 'own', number: 5 });
    expect(LibraryPartParams.parse({ subject: 'medicine', number: '0' }).number).toBe(0);
    for (const bad of ['five', '1.5', '05', '0x5', '1e1', ' 5', '+5', '-0', '', '1000']) expect(LibraryPartParams.safeParse({ subject: 'own', number: bad }).success).toBe(false);
  });
});
