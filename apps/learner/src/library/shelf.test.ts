import { describe, expect, it } from 'vitest';
import { anyOf, bookSpoken, bookTally, leadsWithNote, severalOf, type ShelfBook } from './shelf';

const book = (o: Partial<ShelfBook> = {}): ShelfBook => ({ slug: 'williams-obstetrics-26e', title: 'Williams Obstetrics', edition: '26e', shortLabel: 'WO26', notes: 9, read: 3, today: false, left: null, ...o });

describe('the names of a subject’s books', () => {
  it('stand only when there are several', () => {
    expect(severalOf(null)).toEqual([]);
    expect(severalOf({ books: [book()] })).toEqual([]);
    expect(severalOf({ books: [book(), book({ slug: 'g' })] })).toHaveLength(2);
  });
  it('the open book says how much of it is read, whatever waits in it', () => {
    expect(bookTally(book({ left: 6, today: true }), true)).toEqual({ dot: false, today: false, text: '3 of 9 read' });
    expect(bookTally(book({ read: 0, notes: 3 }), true).text).toBe('3 notes');
    expect(bookTally(book({ read: 0, notes: 1 }), true).text).toBe('1 note');
  });
  it('another says what is left of a note begun there, before today’s note, before its count', () => {
    expect(bookTally(book({ left: 6, today: true }), false)).toEqual({ dot: true, today: false, text: '6 min left' });
    expect(bookTally(book({ today: true }), false)).toEqual({ dot: false, today: true, text: '3 of 9 read' });
    expect(bookTally(book(), false)).toEqual({ dot: false, today: false, text: '3 of 9 read' });
  });
  it('are spoken in full', () => {
    expect(bookSpoken(book({ left: 6, today: true }))).toBe('Williams Obstetrics, 3 of 9 notes read, a note with 6 minutes left, today’s note is here.');
    expect(bookSpoken(book({ read: 0, notes: 1, left: 1 }))).toBe('Williams Obstetrics, 1 note, a note with 1 minute left.');
  });
  it('say, before the book loads, whether a note will lead it', () => {
    expect([leadsWithNote(undefined), leadsWithNote(book()), leadsWithNote(book({ left: 2 })), leadsWithNote(book({ today: true }))]).toEqual([false, false, true, true]);
  });
  it('join as "A, B or C"', () => {
    expect([anyOf(['A']), anyOf(['A', 'B']), anyOf(['A', 'B', 'C'])]).toEqual(['A', 'A or B', 'A, B or C']);
  });
});
