import { describe, expect, it } from 'vitest';
import { emptyLine, filterRows, MARK_FILTERS } from './filter';
import type { MarkRow } from './markRows';

const row = (id: string, body: MarkRow['body']): MarkRow => ({ id, key: id, rx: false, heading: id, body, rxLine: null, opens: null });
const ROWS = [
  row('h1', { kind: 'words', text: 'Duke criteria' }),
  row('ink:b2', { kind: 'ink', block: 'b2', changed: false }),
  row('n1', { kind: 'note', text: 'ask about echo', fits: true, section: 's1' }),
  row('h2', { kind: 'thing', what: 'Table', name: 'Major criteria' }),
  row('ink:b5', { kind: 'ink', block: 'b5', changed: true }),
];

describe('My marks filter (board PenAcrossApp)', () => {
  it('has the board’s four chips, in its order', () => expect(MARK_FILTERS.map((f) => f.label)).toEqual(['All', 'Ink', 'Highlights', 'Notes']));

  it('Ink keeps her handwriting rows, in the note’s order; All keeps everything', () => {
    expect(filterRows(ROWS, 'ink').map((r) => r.id)).toEqual(['ink:b2', 'ink:b5']);
    expect(filterRows(ROWS, 'all')).toBe(ROWS);
  });

  it('Highlights keeps her highlights and whole-thing marks; Notes her typed notes', () => {
    expect(filterRows(ROWS, 'highlights').map((r) => r.id)).toEqual(['h1', 'h2']);
    expect(filterRows(ROWS, 'notes').map((r) => r.id)).toEqual(['n1']);
  });

  it('says so when a filter leaves nothing', () => {
    expect(filterRows([ROWS[0]!], 'ink')).toEqual([]);
    expect(emptyLine('ink')).toBe('No ink in this note yet.');
  });
});
