import { describe, expect, it } from 'vitest';
import { sectionBlocks } from './sectionBlocks';

const b = (id: string, type: string, level?: number) => ({ id, type, level }) as never;

describe('sectionBlocks', () => {
  const blocks = [b('p0', 'text'), b('h1', 'heading', 1), b('p1', 'text'), b('h2', 'heading', 2), b('p2', 'text'), b('h3', 'heading', 1), b('p3', 'text')];
  it('takes the blocks under a level-1 heading, up to the next', () => {
    expect(sectionBlocks(blocks, 'h1').map((x: { id: string }) => x.id)).toEqual(['p1', 'h2', 'p2']);
    expect(sectionBlocks(blocks, 'h3').map((x: { id: string }) => x.id)).toEqual(['p3']);
  });
  it('takes the opening for the empty anchor, and nothing for a heading it lacks', () => {
    expect(sectionBlocks(blocks, '').map((x: { id: string }) => x.id)).toEqual(['p0']);
    expect(sectionBlocks(blocks, 'gone')).toEqual([]);
  });
});
