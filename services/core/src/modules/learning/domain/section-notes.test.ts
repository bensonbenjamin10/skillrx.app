import { describe, expect, it } from 'vitest';
import { decideNote, noteBodyKey, noteFits, orderNotes, type StoredNote } from './section-notes';

const T0 = new Date('2026-12-14T10:00:00Z');
const row = (extra: Partial<StoredNote> = {}): StoredNote => ({ id: 'n1', topicSlug: 'fuo', section: 'h-a', text: 'Mine.', topicVersion: 1, headingPrint: 'b1:a', step: 2, bodyHash: 'h2', createdAt: T0, updatedAt: T0, deletedAt: null, ...extra });
const edit = (step: number, topic = 'fuo') => ({ topic, version: 1, section: 'h-a', text: 'Mine.', step });

describe('a typed note’s send', () => {
  it('creates by a new id; a delete of a note she does not have is notFound', () => {
    expect(decideNote(null, edit(1), 'h')).toBe('create');
    expect(decideNote(null, edit(4), 'h')).toBe('create');
    expect(decideNote(null, { step: 2, deleted: true }, 'h')).toBe('notFound');
  });
  it('the step it has, or lower, with its body is the same send; with another body a conflict; past it, applied', () => {
    expect(decideNote(row(), edit(2), 'h2')).toBe('same');
    expect(decideNote(row(), edit(1), 'h2')).toBe('same');
    expect(decideNote(row(), edit(2), 'other')).toBe('conflict');
    expect(decideNote(row(), edit(3), 'other')).toBe('apply');
    expect(decideNote(row(), { step: 3, deleted: true }, 'd')).toBe('apply');
  });
  it('a note on another topic under the same id is a conflict', () => {
    expect(decideNote(row(), edit(3, 'other'), 'x')).toBe('conflict');
  });
  it('names a send by its body without the step; every delete is one body', () => {
    expect(noteBodyKey(edit(1))).toBe(noteBodyKey(edit(5)));
    expect(noteBodyKey({ step: 2, deleted: true })).toBe(noteBodyKey({ step: 9, deleted: true }));
  });
});

describe('where a note stands on the live note', () => {
  const live = new Map([
    ['h-a', { print: 'b1:a', at: 0 }],
    ['h-b', { print: 'b1:b', at: 1 }],
  ]);
  it('fits while its heading’s words are the same; before the first heading always; never on a note not live', () => {
    expect(noteFits(row(), live)).toBe(true);
    expect(noteFits(row({ headingPrint: 'b1:old' }), live)).toBe(false);
    expect(noteFits(row({ section: 'h-gone' }), live)).toBe(false);
    expect(noteFits(row({ section: '', headingPrint: null }), live)).toBe(true);
    expect(noteFits(row(), null)).toBe(false);
  });
  it('lists by the note’s order of sections, before the first first, a section gone last, then oldest first', () => {
    const at = (s: number) => new Date(T0.getTime() + s * 1000);
    const notes = [row({ id: 'b2', section: 'h-b', createdAt: at(2) }), row({ id: 'gone', section: 'h-x' }), row({ id: 'b1', section: 'h-b', createdAt: at(1) }), row({ id: 'top', section: '' }), row({ id: 'a', section: 'h-a', createdAt: at(9) })];
    expect(orderNotes(notes, live).map((n) => n.id)).toEqual(['top', 'a', 'b1', 'b2', 'gone']);
  });
});
