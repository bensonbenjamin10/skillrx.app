import type { LibraryCounts } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { filterEmpty } from './empty';

const c = (o: Partial<LibraryCounts>): LibraryCounts => ({ notes: 2, read: 0, highYield: 2, highYieldRead: 0, short: 1, shortRead: 0, shortHighYield: 1, shortHighYieldRead: 0, chapters: 12, chaptersWithNotes: 2, ...o });

describe('a filter with nothing in it', () => {
  it('is null while something shows, and for a part with no notes', () => {
    expect(filterEmpty(c({}), { pick: 'toRead', hy: false }, 'Part 12', null)).toBeNull();
    expect(filterEmpty(c({ notes: 0, highYield: 0 }), { pick: 'read', hy: false }, 'Part 18', null)).toBeNull();
  });
  it('says the board’s words for high yield read in a part', () => {
    expect(filterEmpty(c({}), { pick: 'read', hy: true }, 'Part 12', 8)).toEqual({
      title: 'No high-yield note in Part 12 is read yet',
      body: 'Both are still to read. Your plan reaches the first in week 8.',
      action: { label: 'Show the 2 to read', show: { pick: 'toRead', hy: true } },
    });
  });
  it('says nothing read yet on Home', () => {
    expect(filterEmpty(c({ notes: 214, highYield: 58 }), { pick: 'read', hy: false }, null, null)?.title).toBe('Nothing read yet');
  });
  it('offers the read notes when all are read, and all notes when none is high yield', () => {
    expect(filterEmpty(c({ read: 2, highYieldRead: 2 }), { pick: 'toRead', hy: false }, 'Part 3', null)?.action.label).toBe('Show the read notes');
    expect(filterEmpty(c({ highYield: 0 }), { pick: 'all', hy: true }, 'Part 3', null)).toMatchObject({ title: 'No high-yield note in Part 3 yet', action: { label: 'Show all notes' } });
  });
});
