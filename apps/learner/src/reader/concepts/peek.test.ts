import { describe, expect, it } from 'vitest';
import type { ConceptPeek, ConceptStanding } from '@skillrx/contracts';
import { captionOf, COMES_BACK, keyLine, linkLook, linkLookFor, NEW_STANDING, recordLine, secondButton, secondLabel, taughtIn } from './peek';

const peek = (over: Partial<ConceptPeek> = {}): ConceptPeek => ({
  slug: 'culture-negative-ie',
  name: 'Culture-negative endocarditis',
  definition: [{ text: 'Endocarditis with sterile blood cultures.' }],
  home: { topic: 'infective-endocarditis', title: 'Infective endocarditis', section: 'India vs the textbook', block: 'b12' },
  here: false,
  ...over,
});
const s = (over: Partial<ConceptStanding> = {}): ConceptStanding => ({ ...NEW_STANDING('culture-negative-ie'), ...over });

describe('the link', () => {
  it('is a plain link until two questions on it are missed', () => {
    expect(linkLook(undefined)).toBe('link');
    expect(linkLook(s({ missed: 1, right: 3 }))).toBe('link');
    expect(linkLook(s({ missed: 2 }))).toBe('missed');
  });
  it('is plain text when the note read does not list it (no live home)', () => expect(linkLookFor(undefined, s({ missed: 3 }))).toBeNull());
  it('is plain text while its home is outside her book (D-77), missed or not', () => {
    expect(linkLookFor(peek(), s({ homeInYourBook: false }))).toBeNull();
    expect(linkLookFor(peek(), s({ homeInYourBook: false, missed: 4 }))).toBeNull();
  });
  it('is a link again once its home is back in her book', () => expect(linkLookFor(peek(), s({ missed: 2 }))).toBe('missed'));
  it('stays a link where its home is this note', () => expect(linkLookFor(peek({ here: true }), s({ homeInYourBook: false }))).toBe('link'));
  it('is plain text for a home in another note when her standing could not be read', () => expect(linkLookFor(peek(), undefined)).toBeNull());
  it('stays a link, as new, for its home in this note with no standing', () => expect(linkLookFor(peek({ here: true }), undefined)).toBe('link'));
});

describe('the record line', () => {
  it('says nothing while the concept is new to her', () => expect(recordLine(s())).toBeNull());
  it('counts the right answers when none was missed, with the tick', () => expect(recordLine(s({ right: 4 }))).toEqual({ look: 'right', text: '4 of 4 right so far' }));
  it('reads one miss as the plain record, without the tick', () => {
    expect(recordLine(s({ missed: 1, right: 3 }))).toEqual({ look: 'mixed', text: '3 of 4 right so far' });
    expect(recordLine(s({ missed: 1 }))).toEqual({ look: 'mixed', text: '0 of 1 right so far' });
  });
  it('names the misses from two', () => expect(recordLine(s({ missed: 2, right: 5 }))).toEqual({ look: 'missed', text: 'Missed in 2 questions' }));
});

describe('the second button', () => {
  it('goes to the section when the concept is taught in this note, whatever else holds', () => {
    const b = secondButton(peek({ here: true }), s({ homeInYourBook: false, opensNow: false }), false);
    expect(b.kind).toBe('go');
    expect(secondLabel(b)).toBe('Go to section');
    expect(captionOf(b)).toEqual({ text: COMES_BACK, stop: false });
  });
  it('opens tomorrow when the section is past where today’s free reading cut this note', () => {
    const b = secondButton(peek({ here: true }), s(), true, true);
    expect(secondLabel(b)).toBe('Opens tomorrow');
    expect(captionOf(b).text).toBe('Free reading is used for today.');
  });
  it('opens the home note', () => {
    const b = secondButton(peek(), s(), true);
    expect(secondLabel(b)).toBe('Open in note');
    expect(captionOf(b).stop).toBe(false);
  });
  it('is left out when the home note is not in her book', () => {
    const b = secondButton(peek(), s({ homeInYourBook: false, opensNow: false }), false);
    expect(secondLabel(b)).toBeNull();
    expect(captionOf(b)).toEqual({ text: 'The note that teaches this isn’t in your book.', stop: true });
  });
  it('opens tomorrow once today’s free reading is used', () => {
    const b = secondButton(peek(), s({ opensNow: false }), false);
    expect(secondLabel(b)).toBe('Opens tomorrow');
    expect(captionOf(b).text).toBe('Free reading is used for today.');
  });
  it('cannot open a note offline', () => {
    const b = secondButton(peek(), s(), false);
    expect(secondLabel(b)).toBe('Open in note');
    expect(captionOf(b).text).toBe('You’re offline, and that note isn’t on this device yet.');
  });
});

describe('taught in', () => {
  it('names the note and its section', () => expect(taughtIn(peek())).toBe('Infective endocarditis › India vs the textbook'));
  it('names the note alone when the home has no section above it', () => expect(taughtIn(peek({ home: { ...peek().home, section: null } }))).toBe('Infective endocarditis'));
});

describe('key line', () => {
  it('offers O only for a button that can be used', () => {
    expect(keyLine({ kind: 'open' })).toBe('Tab next link · Enter open · Esc close · O open in note');
    expect(keyLine({ kind: 'go' })).toBe('Tab next link · Enter open · Esc close · O go to section');
    expect(keyLine({ kind: 'tomorrow' })).toBe('Tab next link · Enter open · Esc close');
    expect(keyLine({ kind: 'open' }, true)).toBe('Tab next link · Enter open · Esc close · B save as card · O open in note');
    expect(keyLine({ kind: 'none' }, true)).toBe('Tab next link · Enter open · Esc close · B save as card');
  });
});
