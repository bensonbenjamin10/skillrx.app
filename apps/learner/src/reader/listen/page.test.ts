import { describe, expect, it } from 'vitest';
import { atFoot, pagesOwnAtEnd, shownUpTo } from './page';

const ids = ['a', 'b', 'c', 'd'];

describe('the page at Listen’s ends (R1-162 re-walk)', () => {
  it('U2b: while Listen holds a whole page, the limit cuts nothing', () => {
    expect(shownUpTo(1, null, 2)).toBeNull();
  });
  it('U2b: held at a cut page, it grows to what the voice said, never shrinks', () => {
    expect(shownUpTo(0, 1, 2)).toBe(2);
    expect(shownUpTo(0, 2, 1)).toBe(2);
    expect(shownUpTo(0, 2, null)).toBe(2);
  });
  it('U2b: not held, the reader’s own rule', () => {
    expect(shownUpTo(1, undefined, 3)).toBe(1);
    expect(shownUpTo(null, undefined, 3)).toBeNull();
  });
  it('N1: a scroll at the foot with the line below or at the reading line is the page’s', () => {
    const foot = { y: 900, view: 600, content: 1500 };
    expect(atFoot(foot)).toBe(true);
    expect(pagesOwnAtEnd(foot, ids, 'd', 'c')).toBe(true);
    expect(pagesOwnAtEnd(foot, ids, 'c', 'c')).toBe(true);
  });
  it('N1: scrolling away from the foot, or with the line above, is the doctor’s', () => {
    expect(pagesOwnAtEnd({ y: 700, view: 600, content: 1500 }, ids, 'd', 'c')).toBe(false);
    expect(pagesOwnAtEnd({ y: 900, view: 600, content: 1500 }, ids, 'a', 'c')).toBe(false);
    expect(pagesOwnAtEnd({ y: 900, view: 600, content: 1500 }, ids, null, 'c')).toBe(false);
  });
});
