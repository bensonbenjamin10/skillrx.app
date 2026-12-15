import type { Highlight } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { decodeInk } from '../ink/engine';
import { BLOCKS, EVERY, TABLET, stroke } from '../ink/testInk';
import { sectionsOf } from '../model';
import { bodyLine, countLine, markRows, spokenRow, type MarkRow } from './markRows';
import { inkKey, inkRows, inkSpots, isInkKey, spotsKey, spotsOf, withInk } from './inkRows';

const SECTIONS = sectionsOf(BLOCKS);
const lines = (...s: ReturnType<typeof stroke>[]) => decodeInk(s, [TABLET]).lines;
const firsts = (ls: ReturnType<typeof lines>) => new Map(ls.map((l) => [l.block, l] as const));
const rowsOf = (ls: ReturnType<typeof lines>, blocks = BLOCKS, every: ReadonlySet<string> = EVERY) => inkRows(inkSpots(ls), blocks, sectionsOf(blocks), every, firsts(ls));

describe('My marks: her ink as rows (R1-170, boards PenMarks)', () => {
  it('one row per block she wrote on, however many strokes, named by its section, opening the block', () => {
    const ls = lines(stroke({ block: 'b-a' }), stroke({ block: 'b-a' }), stroke({ block: 'b-c', section: 'h-3', after: 'h-3' }));
    const rows = rowsOf(ls);
    expect(rows.map((r) => r.heading)).toEqual(['Your ink · One', 'Your ink · Three']);
    expect(rows.map((r) => r.opens)).toEqual([{ block: 'b-a' }, { block: 'b-c' }]);
    expect(rows[0]).toMatchObject({ id: 'ink:b-a', key: 'ink:b-a', rx: false, rxLine: null, body: { kind: 'ink', block: 'b-a', changed: false } });
    expect(isInkKey(rows[0]!.key)).toBe(true);
    expect(isInkKey('note:x')).toBe(false);
  });

  it('a block with any ink written before it changed is a changed row (dimmed, dashed)', () => {
    const rows = rowsOf(lines(stroke({ block: 'b-b' }), stroke({ block: 'b-b', fits: false })));
    expect(rows).toHaveLength(1);
    expect(rows[0]!.body).toEqual({ kind: 'ink', block: 'b-b', changed: true });
    expect(bodyLine(rows[0]!.body)).toBe('Handwriting, written before the note changed here');
  });

  it('ink on a block the note no longer has opens where its card stands; at another depth it opens nothing', () => {
    const gone = rowsOf(lines(stroke({ block: 'b-old', section: 'h-1', after: 'b-a', fits: false })));
    expect(gone[0]).toMatchObject({ heading: 'Your ink · no longer in the note', opens: { block: 'b-a' }, body: { changed: true } });
    const shown = BLOCKS.filter((b) => b.id !== 'b-c');
    const elsewhere = rowsOf(lines(stroke({ block: 'b-c', section: 'h-3', after: 'h-3' })), shown);
    expect(elsewhere[0]).toMatchObject({ heading: 'Your ink · not in your note', opens: null });
  });

  it('the key changes only when the blocks with ink change, and reads back', () => {
    const one = inkSpots(lines(stroke({ block: 'b-a' })));
    const two = inkSpots(lines(stroke({ block: 'b-a' }), stroke({ block: 'b-a' })));
    expect(spotsKey(one)).toBe(spotsKey(two));
    const changed = inkSpots(lines(stroke({ block: 'b-a' }), stroke({ block: 'b-c', fits: false })));
    expect(spotsOf(spotsKey(changed))).toEqual(changed);
    expect(spotsOf('')).toEqual([]);
    expect(inkSpots(null)).toEqual([]);
  });

  it('joins her marks in the note’s order: after the marks on its block, before the section’s typed notes', () => {
    const hl = (id: string, block: string): Highlight => ({ id, anchor: { block, range: [0, 1] }, origin: 'doctor', askId: null, label: null, version: 1, fits: true, at: '2026-12-15T10:00:00.000Z' });
    const marks = markRows([hl('h-b', 'b-b'), hl('h-c', 'b-c'), hl('h-a', 'b-a')], BLOCKS, SECTIONS);
    const note: MarkRow = { id: 'n1', key: 'note:n1', rx: false, heading: 'Your note · One', body: { kind: 'note', text: 'raw milk', fits: true }, rxLine: null, opens: { block: 'h-1' } };
    const gone: MarkRow = { ...marks[0]!, id: 'h-x', opens: null };
    const ink = rowsOf(lines(stroke({ block: 'b-a' }), stroke({ block: 'b-c', section: 'h-3', after: 'h-3' })));
    expect(withInk([...marks, note, gone], ink, BLOCKS, SECTIONS).map((r) => r.id)).toEqual(['h-a', inkKey('b-a'), 'h-b', 'n1', 'h-c', inkKey('b-c'), 'h-x']);
    expect(withInk(marks, [], BLOCKS, SECTIONS)).toEqual(marks);
  });

  it('counts with her marks and is said as handwriting', () => {
    const rows = rowsOf(lines(stroke({ block: 'b-a' })));
    expect(countLine(rows.length + 4)).toBe('5 marks, in reading order');
    expect(spokenRow(rows[0]!)).toBe('Your ink · One. Handwriting');
  });
});
