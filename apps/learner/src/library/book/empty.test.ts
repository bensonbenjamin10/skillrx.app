import type { LibraryCounts } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { filterEmpty } from './empty';
import { SHOW_ALL, type Show } from './show';

const c = (o: Partial<LibraryCounts>): LibraryCounts => ({ notes: 2, read: 0, highYield: 2, highYieldRead: 0, short: 1, shortRead: 0, shortHighYield: 1, shortHighYieldRead: 0, chapters: 12, chaptersWithNotes: 2, ...o });
const show = (o: Partial<Show>): Show => ({ ...SHOW_ALL, ...o });

describe('a filter with nothing in it', () => {
  it('is null while something shows, and for a part with no notes', () => {
    expect(filterEmpty(c({}), show({ pick: 'toRead' }), 'Part 12')).toBeNull();
    expect(filterEmpty(c({ notes: 0, highYield: 0 }), show({ pick: 'read' }), 'Part 18')).toBeNull();
  });
  it('up to 15 min with none that short says the notes run longer and that she can stop anywhere (board StatePartNone)', () => {
    expect(filterEmpty(c({ notes: 4, short: 0 }), show({ short: true }), 'Part 12')).toEqual({
      title: 'Nothing up to 15 minutes here',
      body: 'The 4 notes take longer. You can stop at any section and it keeps your place.',
      action: { label: 'Show all', show: SHOW_ALL },
    });
    expect(filterEmpty(c({ notes: 4, read: 3, short: 0 }), show({ pick: 'toRead', short: true }), 'Part 12')?.body).toMatch(/^The one note to read takes longer\./);
  });
  it('is not the length’s doing when nothing matches without it either', () => {
    expect(filterEmpty(c({}), show({ pick: 'read', short: true }), 'Part 12')).toMatchObject({ title: 'No note in Part 12 is read yet', action: { show: show({ pick: 'toRead' }) } });
  });
  it('says high yield not read in a part, and offers those to read', () => {
    expect(filterEmpty(c({}), show({ pick: 'read', hy: true }), 'Part 12')).toMatchObject({ title: 'No high-yield note in Part 12 is read yet', action: { show: show({ pick: 'toRead', hy: true }) } });
  });
  it('says nothing read yet on Home, and offers today’s topic when there is one', () => {
    expect(filterEmpty(c({ notes: 214, highYield: 58 }), show({ pick: 'read' }), null, true)).toMatchObject({ title: 'Nothing read yet', action: { today: true } });
    expect(filterEmpty(c({ notes: 214, highYield: 58 }), show({ pick: 'read' }), null)?.action.today).toBeUndefined();
  });
  it('offers the read notes when all are read, and all notes when none is high yield', () => {
    expect(filterEmpty(c({ read: 2, highYieldRead: 2 }), show({ pick: 'toRead' }), 'Part 3')?.action.label).toBe('Show the read notes');
    expect(filterEmpty(c({ highYield: 0 }), show({ hy: true }), 'Part 3')).toMatchObject({ title: 'No high-yield note in Part 3 yet', action: { label: 'Show all' } });
  });
});
