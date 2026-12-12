import type { Library, LibraryNote } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { BACK_TO_OWN, chapterLine, comingCopy, continueLine, firstPreview, headerLine, meanwhileLine, partCount, partOf, previewOf, rowLabel, statusLine } from './view';

const note = (over: Partial<LibraryNote> = {}): LibraryNote => ({
  slug: 'infective-endocarditis',
  title: 'Infective endocarditis',
  chapter: { number: 128, title: 'Infective endocarditis', pages: { from: 1027, to: 1040 } },
  state: 'new',
  minutes: 12,
  minutesLeft: null,
  planWeek: null,
  checks: 6,
  checksAnswered: 0,
  checksRight: 0,
  sections: ['Who gets it, and with what', 'Diagnosis'],
  reviewedBy: 'Benson Benjamin, MD',
  reviewedAt: '2026-12-11T19:30:00.000Z',
  ...over,
});

const library = (over: Partial<Library> = {}): Library => ({
  subject: { id: 'general-medicine', name: 'Medicine', textbook: 'Harrison’s 21e' },
  own: true,
  book: { slug: 'harrisons-21e', title: 'Harrison’s Principles of Internal Medicine', edition: '21e', shortLabel: 'Harrison’s 21e' },
  notes: 3,
  read: 1,
  continue: 'acute-kidney-injury',
  parts: [
    { title: 'Infectious diseases', read: 1, notes: [note({ slug: 'cap', title: 'Community-acquired pneumonia', state: 'read', checksAnswered: 6, checksRight: 6 }), note({ state: 'today' })] },
    { title: null, read: 0, notes: [note({ slug: 'acute-kidney-injury', title: 'Acute kidney injury', state: 'continue', minutesLeft: 7, chapter: { number: 310, title: 'AKI', pages: { from: 2297 } } })] },
  ],
  elsewhere: null,
  ...over,
});

describe('the Library’s words', () => {
  it('names the book as the doctor’s own textbook, and another subject’s without "your"', () => {
    expect(headerLine(library())).toBe('Harrison’s 21e · your Medicine textbook · 3 notes');
    expect(headerLine(library({ own: false, notes: 1 }))).toBe('Harrison’s 21e · Medicine · 1 note');
  });

  it('on a phone the header is the book and the count alone, so it stays one line', () => {
    expect(headerLine(library(), true)).toBe('Harrison’s 21e · 3 notes');
    expect(headerLine(library({ own: false, notes: 1 }), true)).toBe('Harrison’s 21e · 1 note');
  });

  it('in a subject opened meanwhile, says so beside the way back', () => {
    expect(meanwhileLine(library({ own: false }).subject.name)).toBe('You’re in Medicine while your own subject’s notes are written.');
    expect(BACK_TO_OWN).toBe('Back to your subject');
  });

  it('counts a part’s read notes', () => {
    expect(partCount(library().parts[0]!)).toBe('1 of 2 read');
  });

  it('says where the doctor stands in each note', () => {
    // A read note's score is out of the checks answered, as on the first win; none answered, no score.
    expect(statusLine(note({ state: 'read', checksAnswered: 5, checksRight: 5 }))).toEqual({ lead: null, rest: 'Read · 5 of 5 checks right' });
    expect(statusLine(note({ state: 'read', checksAnswered: 2, checksRight: 1 }))).toEqual({ lead: null, rest: 'Read · 1 of 2 checks right' });
    expect(statusLine(note({ state: 'read', checksAnswered: 1, checksRight: 1 }))).toEqual({ lead: null, rest: 'Read · 1 of 1 check right' });
    expect(statusLine(note({ state: 'read' }))).toEqual({ lead: null, rest: 'Read' });
    expect(statusLine(note({ state: 'read', checks: 0 }))).toEqual({ lead: null, rest: 'Read' });
    expect(statusLine(note({ state: 'today' }))).toEqual({ lead: 'Today', rest: 'about 12 min · 6 checks' });
    expect(statusLine(note({ state: 'today', minutesLeft: 4 }))).toEqual({ lead: 'Today', rest: '4 min left' });
    expect(statusLine(note({ state: 'continue', minutesLeft: 7 }))).toEqual({ lead: 'Continue', rest: '7 min left' });
    expect(statusLine(note({ planWeek: 3, checks: 5 }))).toEqual({ lead: null, rest: 'About 12 min · 5 checks · week 3' });
    expect(statusLine(note({ checks: 1 }))).toEqual({ lead: null, rest: 'About 12 min · 1 check' });
  });

  it('writes the chapter and its pages, one page or a range', () => {
    expect(chapterLine(note())).toBe('Ch 128 · pp 1027–1040');
    expect(chapterLine(note({ chapter: { number: 20, title: 'FUO', pages: { from: 134 } } }))).toBe('Ch 20 · p 134');
  });

  it('reads a row to a screen reader in one sentence', () => {
    expect(rowLabel(note({ state: 'today' }))).toBe('Infective endocarditis. Today, about 12 min, 6 checks. Chapter 128.');
  });

  it('writes the Continue card’s line', () => {
    const l = library();
    expect(continueLine(l.parts[1]!.notes[0]!, l)).toBe('7 min left · Harrison’s 21e, ch 310');
  });

  it('opens the preview on today’s topic, else the note to continue, else the first unread, else the first', () => {
    expect(firstPreview(library())).toBe('infective-endocarditis');
    const noToday = library();
    noToday.parts[0]!.notes[1] = note({ state: 'new' });
    expect(firstPreview(noToday)).toBe('acute-kidney-injury');
    expect(firstPreview(library({ continue: null, parts: [{ title: null, read: 1, notes: [note({ state: 'read' })] }] }))).toBe('infective-endocarditis');
    expect(firstPreview(library({ parts: [] }))).toBeNull();
  });

  it('writes the preview pane: the part and chapter, the time, the reviewer in India time, and the action', () => {
    const l = library();
    expect(partOf(l, 'infective-endocarditis')).toBe('Infectious diseases');
    expect(partOf(l, 'acute-kidney-injury')).toBeNull();
    expect(previewOf(note({ state: 'today' }), 'Infectious diseases')).toEqual({
      kicker: 'Infectious diseases · Ch 128 · pp 1027–1040',
      meta: 'Note · about 12 min · 6 checks',
      reviewed: 'Reviewed by Benson Benjamin, MD · 12 Dec 2026',
      rx: 'Today’s topic in your path, so reading it counts for today.',
      action: 'Start the topic',
    });
    expect(previewOf(note({ planWeek: 3 }), null).meta).toBe('Note · about 12 min · 6 checks');
    expect(previewOf(note({ state: 'continue', minutesLeft: 7 }), null)).toMatchObject({ kicker: 'Ch 128 · pp 1027–1040', meta: 'Note · 7 min left', rx: null, action: 'Continue reading' });
    expect(previewOf(note({ state: 'read', checksAnswered: 6, checksRight: 6, reviewedBy: '' }), null)).toMatchObject({ meta: 'Note · read · 6 of 6 checks right', reviewed: null, action: 'Read again' });
  });

  it('says notes are on the way, and offers the subject that has some', () => {
    const none = library({ subject: { id: 'pediatrics', name: 'Pediatrics', textbook: 'Nelson 22e' }, book: null, parts: [], notes: 0, read: 0, continue: null });
    expect(comingCopy({ ...none, elsewhere: { id: 'general-medicine', name: 'Medicine', notes: 5 } })).toEqual({
      title: 'Your notes are on the way',
      body: 'Notes for Pediatrics, Nelson 22e, are being written and reviewed. Medicine notes are open to you meanwhile.',
      action: 'Open Medicine',
    });
    expect(comingCopy(none)).toMatchObject({ body: 'Notes for Pediatrics, Nelson 22e, are being written and reviewed.', action: null });
  });
});
