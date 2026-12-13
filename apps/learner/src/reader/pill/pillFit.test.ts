import { describe, expect, it } from 'vitest';
import { arrowTo, PILL_COPY, pillWords } from './pillFit';

describe('the selection pill’s words', () => {
  it('reads "Save section" from a 412 window, "Save" on a narrower phone, and icons alone at about 320', () => {
    expect(pillWords(412, 1)).toBe('full');
    expect(pillWords(402, 1)).toBe('short');
    expect(pillWords(390, 1)).toBe('short');
    expect(pillWords(360, 1)).toBe('short');
    // "Saved" (a saved section) keeps its word at 360 and gives way a little sooner than "Save".
    expect(pillWords(360, 1, true)).toBe('short');
    expect(pillWords(356, 1, true)).toBe('icons');
    expect(pillWords(356, 1)).toBe('short');
    expect(pillWords(344, 1)).toBe('icons');
    expect(pillWords(320, 1)).toBe('icons');
    expect(pillWords(1194, 1)).toBe('full');
  });
  it('gives way to large system type, and is the short form before it is laid out', () => {
    expect(pillWords(430, 1.3)).toBe('icons');
    expect(pillWords(600, 1.3)).toBe('full');
    expect(pillWords(0, 1)).toBe('short');
  });
  it('Ask Rx keeps its words, and every action keeps its name', () => {
    expect(PILL_COPY.ask.words.icons).toBe('Ask Rx');
    expect(PILL_COPY.highlight.words.icons).toBeNull();
    expect(PILL_COPY.save.words).toMatchObject({ full: 'Save section', short: 'Save', icons: null });
    expect(PILL_COPY.save.name).toBe('Save this section');
  });
  it('the arrow keys move along the toolbar and stop at its ends', () => {
    expect(arrowTo(3, 0, 'ArrowRight')).toBe(1);
    expect(arrowTo(3, 2, 'ArrowRight')).toBe(2);
    expect(arrowTo(3, 0, 'ArrowLeft')).toBe(0);
    expect(arrowTo(3, 1, 'End')).toBe(2);
    expect(arrowTo(3, 2, 'Home')).toBe(0);
    expect(arrowTo(3, 1, 'a')).toBe(1);
  });
});
