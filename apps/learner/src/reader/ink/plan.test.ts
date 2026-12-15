import { describe, expect, it } from 'vitest';
import { sectionsOf } from '../model';
import { decodeInk } from './engine';
import { EMPTY_PLAN, focusAfterSettle, planInk, removedAnchor, sectionEnd } from './plan';
import { BLOCKS, EVERY, TABLET, TABLET_HERE, WEB_HERE, WIDE_TABLE, stroke } from './testInk';

const lines = (...s: ReturnType<typeof stroke>[]) => decodeInk(s, [TABLET, WIDE_TABLE]).lines;
const plan = (ls: ReturnType<typeof lines>, over: Partial<Parameters<typeof planInk>[0]> = {}) =>
  planInk({ lines: ls, blocks: BLOCKS, every: EVERY, here: TABLET_HERE, sizes: new Map(), stale: false, ...over });
const ids = (m: ReadonlyMap<string, readonly { id: string }[]>) => Object.fromEntries([...m].map(([k, v]) => [k, v.map((l) => l.id)]));

describe('where her ink shows', () => {
  it('over the words at the frame she wrote at; one card per section, after its last block, elsewhere (M4)', () => {
    const a = stroke({ block: 'b-a' });
    const b = stroke({ block: 'b-b' });
    const tablet = plan(lines(a, b));
    expect(ids(tablet.over)).toEqual({ 'b-a': [a.id], 'b-b': [b.id] });
    expect(tablet.cards.size).toBe(0);
    // On the web both are in ONE card after b-b, never between the heading and its first paragraph.
    const web = plan(lines(a, b), { here: WEB_HERE });
    expect(ids(web.cards)).toEqual({ 'b-b': [a.id, b.id] });
    expect(web.over.size).toBe(0);
  });

  it('a highlighter swipe on a heading goes to the end of its section, not after the heading', () => {
    const h = stroke({ block: 'h-1', tool: 'highlighter', colour: 'yellow' });
    expect(ids(plan(lines(h), { here: WEB_HERE }).cards)).toEqual({ 'b-b': [h.id] });
  });

  it('dims ink on a block that changed, after that block (Delete and Keep it)', () => {
    const d = stroke({ block: 'b-a', fits: false });
    const p = plan(lines(d));
    expect(ids(p.dimmed)).toEqual({ 'b-a': [d.id] });
    expect(p.removed.size + p.cards.size + p.over.size).toBe(0);
  });

  it('places ink on a block the note no longer has after where it stood (H1)', () => {
    const gone = stroke({ block: 'b-gone', section: 'h-2', after: 'b-table', fits: false });
    expect(ids(plan(lines(gone)).removed)).toEqual({ 'b-table': [gone.id] });
  });

  it('…or at the end of its section when the block before it went too, or the end of the note when the section went', () => {
    const s = sectionsOf(BLOCKS);
    expect(removedAnchor({ after: 'b-also-gone', section: 'h-2' }, BLOCKS, s)).toBe('b-photo');
    expect(removedAnchor({ after: 'b-also-gone', section: 'h-gone' }, BLOCKS, s)).toBe('b-c');
    // Before the first heading, with nothing there: the note's end.
    expect(removedAnchor({ after: null, section: '' }, BLOCKS, s)).toBe('b-c');
  });

  it('does not draw ink on a block shown to another depth (it is in the note, not on screen)', () => {
    const p = plan(lines(stroke({ block: 'b-b' })), { blocks: BLOCKS.filter((b) => b.id !== 'b-b') });
    expect([p.over.size, p.cards.size, p.dimmed.size, p.removed.size]).toEqual([0, 0, 0, 0]);
  });

  it('stale: every line in its section’s card, with no Delete or Keep it anywhere', () => {
    const p = plan(lines(stroke({ block: 'b-a' }), stroke({ block: 'b-b', fits: false }), stroke({ block: 'b-gone', after: 'b-a', fits: false })), { stale: true });
    expect(p.dimmed.size + p.removed.size + p.over.size).toBe(0);
    expect([...p.cards.keys()]).toEqual(['b-b', 'b-a']);
    expect(p.stale).toBe(true);
  });

  it('a wide table’s ink waits for the table to be measured: no card that then vanishes (M1)', () => {
    const t = stroke({ block: 'b-table', frame: WIDE_TABLE.id });
    const before = plan(lines(t));
    expect([before.over.size, before.cards.size]).toEqual([0, 0]);
    expect(before.inked.has('b-table')).toBe(true);
    expect(ids(plan(lines(t), { sizes: new Map([['b-table', { width: 900, height: 300 }]]) }).over)).toEqual({ 'b-table': [t.id] });
    expect(ids(plan(lines(t), { sizes: new Map([['b-table', { width: 700, height: 300 }]]) }).cards)).toEqual({ 'b-photo': [t.id] });
  });

  it('picture ink is over its picture, and a picture’s shape is known for its cards (L1)', () => {
    const p = plan(lines(stroke({ block: 'b-photo', space: 'box' })), { here: WEB_HERE });
    expect(p.over.get('b-photo')).toHaveLength(1);
    expect(p.ratios.get('b-photo')).toBeCloseTo(4 / 3);
  });

  it('the section’s end, for any of its blocks', () => {
    const s = sectionsOf(BLOCKS);
    expect([0, 1, 2, 3, 7].map((i) => sectionEnd(BLOCKS, s, i))).toEqual(['b-b', 'b-b', 'b-b', 'b-photo', 'b-c']);
  });
});

describe('where focus goes after Delete or Keep it (L4)', () => {
  it('a card on the same or the next block, else the section’s heading, never a card further down (N3)', () => {
    const p = plan(lines(stroke({ block: 'b-b' })), { here: WEB_HERE });
    expect(focusAfterSettle(p, BLOCKS, 'b-a')).toBe('b-b');
    expect(focusAfterSettle(p, BLOCKS, 'b-b')).toBe('b-b');
    // The free-ink card two blocks on (at the section's end) is not where she was: the heading is.
    expect(focusAfterSettle(p, BLOCKS, 'h-1')).toBe('h-1');
    // Not past the section's end, even to the very next block.
    const next = plan(lines(stroke({ block: 'b-table', section: 'h-2', after: 'h-2', fits: false })));
    expect(focusAfterSettle(next, BLOCKS, 'b-b')).toBe('h-1');
    expect(focusAfterSettle(EMPTY_PLAN, BLOCKS, 'b-a')).toBe('h-1');
    expect(focusAfterSettle(EMPTY_PLAN, BLOCKS, 'nowhere')).toBeUndefined();
  });
});
