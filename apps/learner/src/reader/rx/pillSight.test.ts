import { describe, expect, it } from 'vitest';
import { selectionInSight } from './pillSight';

/** The pill's layer on a phone: under the top bar (57) to where the pill rests, 30 px above the foot (844). */
const view = { top: 57, bottom: 814 };

describe('whether the selected words can be seen', () => {
  it('is yes before the layer is laid out', () => {
    expect(selectionInSight({ top: -400, bottom: -380 }, null, 30)).toBe(true);
  });

  it('is yes for words in the note’s view', () => {
    expect(selectionInSight({ top: 300, bottom: 324 }, view, 30)).toBe(true);
  });

  it('is no once every word is under the top bar', () => {
    expect(selectionInSight({ top: 20, bottom: 60 }, view, 30)).toBe(false);
    // A line that still shows more than the bar's shadow counts.
    expect(selectionInSight({ top: 50, bottom: 74 }, view, 30)).toBe(true);
  });

  it('counts words in the band under the pill, down to the foot of the view', () => {
    expect(selectionInSight({ top: 820, bottom: 844 }, view, 30)).toBe(true);
    expect(selectionInSight({ top: 843, bottom: 867 }, view, 30)).toBe(true);
  });

  it('is no once every word is past the foot', () => {
    expect(selectionInSight({ top: 844, bottom: 868 }, view, 30)).toBe(false);
    expect(selectionInSight({ top: 1200, bottom: 1224 }, view, 30)).toBe(false);
  });
});
