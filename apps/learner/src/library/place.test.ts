import type { LibraryHome } from '@skillrx/contracts';
import { afterEach, describe, expect, it } from 'vitest';
import { forgetLoads, keepLoad, lastLoad, timesForgotten } from '../states/lastLoad';
import { keptOf, namesFor, namesOver, slugOf } from './place';
import type { ShelfBook } from './shelf';

const book = (slug: string, read = 0): ShelfBook => ({ slug, title: slug, edition: '1e', shortLabel: 'X', notes: 9, read, today: false, left: null });
const home = (subject: string, open: string, books: ShelfBook[], own = true) => ({ subject: { id: subject, name: subject, textbook: subject }, own, book: books.find((b) => b.slug === open), books }) as unknown as LibraryHome;
const obgyn = home('obgyn', 'obs', [book('obs', 3), book('gyn')]);

describe('which book the Library opens', () => {
  const none = { named: null, stale: false, chosen: null, opened: null };
  it('the address names it before the last choice, and that before the one the page was on', () => {
    expect(slugOf(none)).toBeNull();
    expect(slugOf({ ...none, opened: 'obs' })).toBe('obs');
    expect(slugOf({ ...none, chosen: 'gyn', opened: 'obs' })).toBe('gyn');
    expect(slugOf({ named: 'obs', stale: false, chosen: 'gyn', opened: 'gyn' })).toBe('obs');
  });
  it('a page left open through a goal switch forgets the book it was on, and its address', () => {
    const before = timesForgotten();
    keepLoad('library:book', 'doc', 'gyn');
    forgetLoads();
    expect(timesForgotten()).not.toBe(before);
    expect(slugOf({ named: 'gyn', stale: true, chosen: lastLoad('library:book', 'doc'), opened: 'gyn' })).toBeNull();
    expect(slugOf({ named: 'gyn', stale: true, chosen: 'new', opened: null })).toBe('new');
  });
});

describe('the names that stand before a book has loaded', () => {
  afterEach(forgetLoads);
  const kept = keptOf(obgyn);
  it('are those of the subject on the page, and no other’s', () => {
    expect(namesFor(kept, 'gyn', null)).toHaveLength(2);
    expect(namesFor(kept, null, null)).toHaveLength(2);
    expect(namesFor(kept, null, 'general-medicine')).toEqual([]);
    expect(namesFor(kept, 'khan', null)).toEqual([]);
    // A link opened another subject's book: its names never stand over the doctor's own.
    expect(namesFor(keptOf(home('obgyn', 'obs', obgyn.books, false)), null, null)).toEqual([]);
    expect(namesFor(null, 'gyn', null)).toEqual([]);
  });
  it('are none for a subject with one book', () => {
    const one = home('general-medicine', 'h', [book('h')]);
    expect(namesFor(keptOf(one), null, null)).toEqual([]);
    expect(namesOver(one, keptOf(one))).toEqual([]);
  });
  it('over a page kept from earlier carry the latest counts', () => {
    const later = keptOf(home('obgyn', 'gyn', [book('obs', 4), book('gyn')]));
    expect(namesOver(obgyn, later).map((b) => b.read)).toEqual([4, 0]);
    expect(namesOver(obgyn, null).map((b) => b.read)).toEqual([3, 0]);
    expect(namesOver(obgyn, keptOf(home('rt', 'k', [book('k'), book('p')]))).map((b) => b.slug)).toEqual(['obs', 'gyn']);
  });
});
