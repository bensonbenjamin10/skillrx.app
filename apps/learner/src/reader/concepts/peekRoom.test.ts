import { describe, expect, it } from 'vitest';
import { wordsRoom } from './peekRoom';

describe('wordsRoom', () => {
  it('leaves a cut inside a line as it is', () => expect(wordsRoom(120, 200)).toBe(120));
  it('moves a cut in the blank above "Taught in" back into the line before it', () => {
    expect(wordsRoom(195, 200)).toBe(200 - 12 - 10);
    expect(wordsRoom(205, 200)).toBe(200 - 12 - 10);
  });
  it('gives the whole room when nothing is cut', () => expect(wordsRoom(undefined, 200)).toBeUndefined());
});
