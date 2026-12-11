import { describe, expect, it } from 'vitest';
import { FLASH_MS, leaveFlash, takeFlash } from './flash';

describe('a line left for the next screen', () => {
  it('is taken once, by the first screen that asks while it is fresh: never shown twice', () => {
    leaveFlash('3 rated. The rest wait on Today.', 1000);
    expect(takeFlash(2000)).toBe('3 rated. The rest wait on Today.');
    expect(takeFlash(2500)).toBeNull();
    leaveFlash('old', 1000);
    expect(takeFlash(1000 + FLASH_MS + 1)).toBeNull();
    leaveFlash('older', 1000);
    leaveFlash('newer', 5000);
    expect(takeFlash(5001)).toBe('newer');
  });
});
