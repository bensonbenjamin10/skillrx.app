import { describe, expect, it } from 'vitest';
import { clock, embedFor, linkFresh, rangeLabel, rangeOf } from './videoTime';

describe('video times', () => {
  it('writes lengths and chapter starts as a clock', () => {
    expect([clock(0), clock(42), clock(372), clock(3723), clock(59.9)]).toEqual(['0:00', '0:42', '6:12', '1:02:03', '0:59']);
    expect(rangeLabel({ start: 42, end: 90 })).toBe('0:42–1:30');
    expect(rangeLabel({ start: 42, end: null })).toBe('from 0:42');
  });

  it('a play link is a chapter, a from/to, or the whole video', () => {
    const chapters = [{ id: 'c1', from: 0, to: 42 }, { id: 'c2', from: 42, to: 90 }];
    expect(rangeOf({ block: 'v', chapter: 'c2' }, chapters)).toEqual({ start: 42, end: 90 });
    expect(rangeOf({ block: 'v', from: 42, to: 90 }, chapters)).toEqual({ start: 42, end: 90 });
    expect(rangeOf({ block: 'v', from: 42 }, chapters)).toEqual({ start: 42, end: null });
    expect(rangeOf({ block: 'v' }, chapters)).toEqual({ start: 0, end: null });
    expect(rangeOf({ block: 'v', chapter: 'gone' }, chapters)).toEqual({ start: 0, end: null });
  });

  it('sets the granted embed to the range, playing, with the page origin', () => {
    const granted = 'https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0&playsinline=1&start=5&end=9';
    const u = new URL(embedFor(granted, { start: 42, end: 90 }, 'https://skillrx.app'));
    expect(u.searchParams.get('start')).toBe('42');
    expect(u.searchParams.get('end')).toBe('90');
    expect(u.searchParams.get('autoplay')).toBe('1');
    expect(u.searchParams.get('origin')).toBe('https://skillrx.app');
    expect(u.searchParams.get('rel')).toBe('0');
    const whole = new URL(embedFor(granted, { start: 0, end: null }, 'https://skillrx.app'));
    expect([whole.searchParams.has('start'), whole.searchParams.has('end')]).toEqual([false, false]);
  });

  it('a stream link is used only while it has a minute left', () => {
    const now = Date.parse('2026-12-12T10:00:00Z');
    expect(linkFresh(null, now)).toBe(true);
    expect(linkFresh('2026-12-12T10:05:00Z', now)).toBe(true);
    expect(linkFresh('2026-12-12T10:00:30Z', now)).toBe(false);
  });
});
