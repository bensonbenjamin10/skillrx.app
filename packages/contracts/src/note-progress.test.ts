import { describe, expect, it } from 'vitest';
import { minutesOf, sectionMinutes, sectionName, sectionsRead, shareAhead } from './note-progress';

const timed = [{ minutes: 3, start: 1 }, { minutes: 4, start: 4 }, { minutes: 3, start: 8 }, { minutes: 4, start: 12 }];

describe('how much of a note is ahead', () => {
  it('weighs the sections by their own minutes, and is all of it before the first section', () => {
    expect(shareAhead(timed, 0, 16)).toBe(1);
    expect(minutesOf(14, shareAhead(timed, 8, 16))).toBe(7);
    expect(shareAhead(timed, 15, 16)).toBe(0);
  });
  it('only goes down as the place moves on', () => {
    for (const sections of [timed, timed.map((s) => ({ ...s, minutes: null })), []]) {
      const seq = Array.from({ length: 16 }, (_, i) => shareAhead(sections, i, 16));
      expect([...seq].sort((a, b) => b - a)).toEqual(seq);
    }
  });
  it('says how much of each section is read', () => {
    expect(sectionsRead(timed, 9, 16)).toEqual([1, 1, 1 / 3, 0]);
    expect(sectionsRead([{ minutes: 1, start: 0 }], 0, 1)).toEqual([1]);
  });
  it('shares the note’s minutes over its sections so they add up to the note', () => {
    expect(sectionMinutes(timed, 16, 14)).toEqual([3, 4, 3, 4]);
    for (const total of [1, 7, 11, 28]) expect(sectionMinutes(timed, 16, total).reduce((a, b) => a + b, 0)).toBe(total);
    expect(sectionMinutes([{ minutes: null, start: 0 }, { minutes: 2, start: 3 }], 12, 8)).toEqual([2, 6]);
    expect(sectionMinutes([], 4, 8)).toEqual([]);
  });
  it('never says no minutes, nor more than the note', () => {
    expect([minutesOf(12, 0), minutesOf(12, 1), minutesOf(1, 0.5)]).toEqual([1, 12, 1]);
  });
  it('drops a section’s number', () => expect(sectionName('3 · How a vegetation forms')).toBe('How a vegetation forms'));
});
