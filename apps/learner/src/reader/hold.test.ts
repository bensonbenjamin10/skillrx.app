import { describe, expect, it } from 'vitest';
import { endsHold, holdOnShape, isHerScroll, rememberOffset } from './hold';

const CONTENT = 5000;
const VIEW = 900;

describe('which scroll is hers (review M1)', () => {
  it('keeps the last few offsets the reader scrolled to, newest last', () => {
    expect(rememberOffset([], 10)).toEqual([10]);
    expect(rememberOffset([1, 2, 3], 4)).toEqual([2, 3, 4]);
    expect(rememberOffset([1, 2], 3, 2)).toEqual([2, 3]);
  });

  it('a late event for an earlier scrollTo of the reader is not hers', () => {
    // Reanchor A scrolled to 1000, then reanchor B to 1044 before A's event reached JS.
    const recent = rememberOffset(rememberOffset([], 1000), 1044);
    expect(isHerScroll(1000, recent, CONTENT, VIEW)).toBe(false);
    expect(isHerScroll(1044, recent, CONTENT, VIEW)).toBe(false);
    expect(isHerScroll(1001, recent, CONTENT, VIEW)).toBe(false);
    // Away from both: hers.
    expect(isHerScroll(1020, recent, CONTENT, VIEW)).toBe(true);
    expect(isHerScroll(1100, recent, CONTENT, VIEW)).toBe(true);
  });

  it('allows for the browser clamping the reader’s offset to the end of a short note', () => {
    expect(isHerScroll(4100, [4600], CONTENT, VIEW)).toBe(false);
  });

  it('with nothing scrolled by the reader yet, the reader’s offset is the top', () => {
    expect(isHerScroll(0, [], CONTENT, VIEW)).toBe(false);
    expect(isHerScroll(40, [], CONTENT, VIEW)).toBe(true);
  });
});

describe('when a held place ends', () => {
  it('no hold, nothing to end', () => {
    expect(endsHold(null, 500, 0, true)).toBe(false);
  });

  it('an event of the reader’s own never ends it, the late one of M1 included', () => {
    const recent = [1000, 1044];
    const hers = isHerScroll(1000, recent, CONTENT, VIEW);
    expect(endsHold({ applied: true }, 1000, 1044, hers)).toBe(false);
  });

  it('once put back, any scroll of hers ends it', () => {
    expect(endsHold({ applied: true }, 1060, 1058, true)).toBe(true);
  });

  it('before it is put back, only a scroll of hers that moved the view ends it (a turn that moved nothing keeps it)', () => {
    expect(endsHold({ applied: false }, 980, 980, true)).toBe(false);
    expect(endsHold({ applied: false }, 981, 980, true)).toBe(false);
    expect(endsHold({ applied: false }, 1020, 980, true)).toBe(true);
  });
});

describe('what a change of the window’s shape does', () => {
  const now = 10_000;

  it('before she moves, the opening place wins', () => {
    expect(holdOnShape(false, true, null, now)).toBe('restore');
    expect(holdOnShape(false, true, { until: now + 500 }, now)).toBe('restore');
  });

  it('a hold still running is extended and keeps its first place (a window dragged wider)', () => {
    expect(holdOnShape(true, false, { until: now + 500 }, now)).toBe('extend');
    expect(holdOnShape(true, false, { until: now }, now)).toBe('extend');
  });

  it('otherwise the place at the top of the view is taken: a spent hold, none, or opened with no place to restore', () => {
    expect(holdOnShape(true, false, { until: now - 1 }, now)).toBe('take');
    expect(holdOnShape(true, false, null, now)).toBe('take');
    expect(holdOnShape(false, false, null, now)).toBe('take');
  });
});
