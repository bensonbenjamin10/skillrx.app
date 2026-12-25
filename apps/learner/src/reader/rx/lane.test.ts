import { describe, expect, it } from 'vitest';
import { besideWords, LANE_NUMBER, laneNumbers, lineOf, markDrop, ringFoot, sameNumbers } from './lane';

const at = (n: number, mid: number) => ({ n, words: `w${n}`, mid });
const drawn = (n: number, top: number) => ({ n, top, words: `w${n}` });

describe('laneNumbers', () => {
  it('centres a number on the middle of its line', () => {
    expect(laneNumbers([at(1, 13.5)], LANE_NUMBER)).toEqual([drawn(1, 6)]);
  });

  it('gives them from the top down, whatever order they were found in', () => {
    const out = laneNumbers(
      [
        at(2, 95),
        at(1, 14),
      ],
      LANE_NUMBER,
    );
    expect(out.map((m) => m.n)).toEqual([1, 2]);
    expect(out[1]!.top).toBe(87);
  });

  it('puts a second number on one line under the first', () => {
    const out = laneNumbers(
      [
        at(2, 14),
        at(1, 14),
      ],
      LANE_NUMBER,
    );
    expect(out).toEqual([
      drawn(1, 6),
      drawn(2, 24),
    ]);
  });
});

describe('markDrop', () => {
  it('leaves the reader’s mark where it is when no number is on its line', () => {
    expect(markDrop([], LANE_NUMBER)).toBe(0);
    expect(markDrop([drawn(1, 60)], LANE_NUMBER)).toBe(0);
  });

  it('puts the mark under a number on the first line: a dot lands on the next line of the note', () => {
    // Board ReaderLayout: the number at 5 to 21, the dot from 36. A dot starts 10 under the block's top.
    expect(10 + markDrop([drawn(1, 5)], LANE_NUMBER)).toBe(36);
  });

  it('goes under the last of the numbers that stand in its way', () => {
    const two = laneNumbers(
      [
        at(1, 14),
        at(2, 14),
      ],
      LANE_NUMBER,
    );
    expect(markDrop(two, LANE_NUMBER)).toBe(24 + 16 + 5);
  });
});

describe('sameNumbers', () => {
  it('knows a number that moved or whose words changed', () => {
    const a = [drawn(1, 6)];
    expect(sameNumbers(a, [drawn(1, 6)])).toBe(true);
    expect(sameNumbers(a, [{ ...drawn(1, 6), words: 'other' }])).toBe(false);
    expect(sameNumbers(a, [drawn(1, 7)])).toBe(false);
    expect(sameNumbers(a, [])).toBe(false);
  });
});

describe('besideWords', () => {
  it('stands a mark clear of the words where the gutter has the room, and in the middle of a phone’s gutter', () => {
    expect(besideWords(32, LANE_NUMBER, 21)).toBe(-21);
    expect(besideWords(40, 9, 21)).toBe(-21);
    // A phone: 2 px of the 20 either side of a number, so none of it is off the screen.
    expect(besideWords(20, LANE_NUMBER, 21)).toBe(-18);
    expect(besideWords(20, 12, 24)).toBe(-16);
  });
});

describe('ringFoot', () => {
  it('starts a box’s word marks under the numbers of its ring', () => {
    // A trap's ring: its outer top 5 above the block, its number's centre 25 under that; the number is 22 with its halo.
    const ring = { box: { top: -5 }, numberY: 25 };
    expect(ringFoot(ring, 1, 2)).toBe(-5 + 25 + 11 + 2);
    expect(ringFoot(ring, 2, 2)).toBe(-5 + 25 + 11 + 22 + 2);
    expect(laneNumbers([at(3, 30)], LANE_NUMBER, ringFoot(ring, 1, 2))[0]!.top).toBe(33);
  });

  it('is no floor where there is no ring, or its number is in the corner', () => {
    expect(ringFoot(null, 0, 2)).toBe(-Infinity);
    expect(ringFoot({ box: { top: -5 }, numberY: 25 }, 0, 2)).toBe(-Infinity);
    expect(ringFoot({ box: { top: -5 }, numberY: 1 }, 1, 2)).toBe(-Infinity);
  });
});

describe('lineOf', () => {
  const lines = [
    { text: 'Fever spikes, ', y: 0 },
    { text: 'salmon rash and ', y: 27 },
    { text: 'high ferritin.', y: 54 },
  ];

  it('finds the line that holds a character', () => {
    expect(lineOf(lines, 0)?.y).toBe(0);
    expect(lineOf(lines, 13)?.y).toBe(0);
    expect(lineOf(lines, 14)?.y).toBe(27);
    expect(lineOf(lines, 30)?.y).toBe(54);
  });

  it('has no line before the text is laid out, or past its end', () => {
    expect(lineOf([], 0)).toBeNull();
    expect(lineOf(lines, 44)).toBeNull();
  });
});
