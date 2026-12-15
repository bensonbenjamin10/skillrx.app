import type { Block } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { limitBlock, pillLine, stopWord } from './stopWord';

// Design pass (PRs 194, 198) ruling 1 and L1: name the block she is in, never "section" unless it ends one.

const blocks = [
  { type: 'heading', id: 'h1', level: 1, text: 'One' },
  { type: 'text', id: 'p1', content: [] },
  { type: 'list', id: 'l1', style: 'bullet', items: [] },
  { type: 'table', id: 't1' },
  { type: 'case', id: 'c1' },
  { type: 'pearl', id: 'pe' },
  { type: 'heading', id: 'h2', level: 2, text: 'Sub' },
  { type: 'text', id: 'p2', content: [] },
  { type: 'video', id: 'v1' },
  { type: 'active-lesson', id: 'al' },
  { type: 'question', id: 'q1' },
  { type: 'heading', id: 'h3', level: 1, text: 'Two' },
  { type: 'trap', id: 'tr' },
  { type: 'text', id: 'p3', content: [] },
] as unknown as Block[];

describe('the stop word', () => {
  it('says paragraph for prose and the block’s own word otherwise', () => {
    expect(stopWord(blocks, 'p1')).toBe('paragraph');
    expect(stopWord(blocks, 'l1')).toBe('list');
    expect(stopWord(blocks, 't1')).toBe('table');
    expect(stopWord(blocks, 'c1')).toBe('case');
    expect(stopWord(blocks, 'pe')).toBe('box');
    expect(stopWord(blocks, 'tr')).toBe('box');
  });
  it('says section only for a section’s last block (a level-2 heading does not end one), or the note’s last', () => {
    expect(stopWord(blocks, 'q1')).toBe('section');
    expect(stopWord(blocks, 'p2')).not.toBe('section');
    expect(stopWord(blocks, 'pe')).not.toBe('section');
    expect(stopWord(blocks, 'p3')).toBe('section');
  });
  it('says section under the server’s section rule, and paragraph when the block is not known', () => {
    expect(stopWord(blocks, 'p1', true)).toBe('section');
    expect(stopWord(blocks, null)).toBe('paragraph');
    expect(stopWord(blocks, 'gone')).toBe('paragraph');
  });
  it('words the pill as approved in R1-08, with the block’s word', () => {
    expect(pillLine(5, 'paragraph')).toBe('5 min of free reading left · you’ll finish this paragraph');
    expect(pillLine(3, 'table')).not.toContain('enough to finish');
  });
  it('names a video or lesson line as prose while the voice says it, never “this video” or “this lesson” (re-walk N2)', () => {
    expect(stopWord(blocks, 'v1')).toBe('video');
    expect(stopWord(blocks, 'v1', false, true)).toBe('paragraph');
    expect(stopWord(blocks, 'al', false, true)).toBe('paragraph');
    expect(stopWord(blocks, 'l1', false, true)).toBe('list');
    expect(stopWord(blocks, 'q1', false, true)).toBe('section');
  });
  it('the limit card names the server’s stop: a check that ends a section is “section”, not “paragraph” (re-walk N1)', () => {
    const ids = blocks.map((b) => b.id);
    // The voice held at the check with no line, then went on past it: the stop is the check.
    expect(limitBlock(ids, ids.indexOf('q1'), null)).toBe('q1');
    expect(stopWord(blocks, limitBlock(ids, ids.indexOf('q1'), null), false, true)).toBe('section');
    expect(limitBlock(ids, ids.indexOf('q1'), 'al')).toBe('q1');
    // A refusal mid-way (no stop known): the last block said.
    expect(limitBlock(ids, null, 'l1')).toBe('l1');
    expect(limitBlock(ids, null, null)).toBeNull();
    // Under the section rule the whole section is named.
    expect(stopWord(blocks, limitBlock(ids, ids.indexOf('t1'), 't1'), true, true)).toBe('section');
  });
});
