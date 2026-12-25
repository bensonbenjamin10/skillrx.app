import { findInLibrary } from '@skillrx/contracts';
import { contents21e } from '@skillrx/contracts/fixtures/library-21e';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShelfBook } from '../shelf';
import { partOpener, submitFind } from './findOpen';
import { statesOf } from './findView';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('expo-router', () => ({ router: { push } }));

const books = [{ slug: 'obs' }, { slug: 'gyn' }, { slug: 'third' }] as ShelfBook[];
const gate = vi.fn((_slug: string, open: () => void) => open());
const enter = (query: string, others: Record<string, () => void>, loaded = true) => {
  const finding = { query, setChapter: vi.fn(), others: { current: new Map(Object.entries(others)) } };
  const find = { contents: loaded ? contents21e : null, found: loaded ? findInLibrary(contents21e, query) : null, stateOf: statesOf(null) };
  submitFind(finding as never, find as never, { gate, onPart: partOpener('obs') }, books);
};

describe('Enter in Find, in a subject with several books', () => {
  beforeEach(() => vi.clearAllMocks());
  it('opens the open book’s first result, through the daily limit’s gate, before any other book’s', () => {
    const gyn = vi.fn();
    enter('AKI', { gyn });
    expect(gate).toHaveBeenCalledWith('acute-kidney-injury', expect.any(Function));
    expect(push).toHaveBeenCalledWith({ pathname: '/topic/[slug]', params: { slug: 'acute-kidney-injury' } });
    expect(gyn).not.toHaveBeenCalled();
  });
  it('opens a part in the book it is a part of', () => {
    enter('part 5', {});
    expect(push).toHaveBeenCalledWith({ pathname: '/library/part/[number]', params: { number: '5', book: 'obs' } });
  });
  it('with nothing in the open book, opens the first other book that has something', () => {
    const [gyn, third] = [vi.fn(), vi.fn()];
    enter('zzzz', { third, gyn });
    expect([gyn.mock.calls.length, third.mock.calls.length, push.mock.calls.length]).toEqual([1, 0, 0]);
  });
  it('waits for the open book’s contents rather than open another’s', () => {
    const gyn = vi.fn();
    enter('zzzz', { gyn }, false);
    expect(gyn).not.toHaveBeenCalled();
  });
});
