import type { Library, LibraryNote } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { BACK_TO_OWN, bookLine, comingCopy, meanwhileLine, reviewedLine, statusLine } from './view';
import { chapterKicker } from './book/show';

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
  it('in a subject opened meanwhile, says so beside the way back', () => {
    expect(meanwhileLine(library({ own: false }).subject.name)).toBe('You’re in Medicine while your own subject’s notes are written.');
    expect(BACK_TO_OWN).toBe('Back to your subject');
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

  it('names the reviewer and the day in India time, and says nothing for a note with none', () => {
    expect(reviewedLine(note())).toBe('Reviewed by Benson Benjamin, MD · 12 Dec 2026');
    expect(reviewedLine(note({ reviewedAt: null }))).toBe('Reviewed by Benson Benjamin, MD');
    expect(reviewedLine(note({ reviewedBy: '' }))).toBeNull();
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

  it('names the chapter’s pages, and leaves them out where the book’s pages are not verified', () => {
    const n = note();
    expect(bookLine(n)).toBe('From the book: Ch 128 · Infective endocarditis · pp 1027–1040');
    expect(bookLine({ ...n, chapter: { ...n.chapter, pages: null } })).toBe('From the book: Ch 128 · Infective endocarditis');
    expect(chapterKicker(5, { number: 139, section: 2, pages: null })).toBe('Part 5 · Section 2 · Ch 139');
  });
});
