import type { Block } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { kindOf } from './placeKind';

const blocks = [
  { id: 'b-film', type: 'labelled-image', labels: [{ id: 'l1' }, { id: 'l2' }] },
  { id: 'b-echo', type: 'video', chapters: [{ id: 'c1' }, { id: 'c2' }] },
  { id: 'b-text', type: 'text' },
] as unknown as Block[];

describe('what a place of the note is, for the actions that fit one kind', () => {
  it('a label is a label of that labelled picture, by its id', () => {
    expect(kindOf(blocks, { block: 'b-film', part: 'l2' })).toBe('label');
    expect(kindOf(blocks, { block: 'b-film', part: 'l9' })).toBe('other');
    expect(kindOf(blocks, { block: 'b-film' })).toBe('other');
  });

  it('a video is the video block, or one of its own chapters', () => {
    expect(kindOf(blocks, { block: 'b-echo' })).toBe('video');
    expect(kindOf(blocks, { block: 'b-echo', part: 'c2' })).toBe('video');
    expect(kindOf(blocks, { block: 'b-echo', part: 'c9' })).toBe('other');
  });

  it('anything else, or a block not shown, is neither', () => {
    expect(kindOf(blocks, { block: 'b-text' })).toBe('other');
    expect(kindOf(blocks, { block: 'b-text', part: 'l1' })).toBe('other');
    expect(kindOf(blocks, { block: 'b-gone', part: 'l1' })).toBe('other');
  });
});
