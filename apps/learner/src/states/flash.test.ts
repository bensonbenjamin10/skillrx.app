import { describe, expect, it } from 'vitest';
import { FLASH_MS, flashShown, leaveFlash, takeFlash } from './flash';

describe('a line left for the next screen', () => {
  it('shows until its toast has gone by, and only while fresh', () => {
    leaveFlash('3 rated. The rest wait on Today.', 1000);
    expect(takeFlash(2000)).toBe('3 rated. The rest wait on Today.');
    expect(takeFlash(2500)).toBe('3 rated. The rest wait on Today.'); // drawn again while it shows
    flashShown('3 rated. The rest wait on Today.');
    expect(takeFlash(3000)).toBeNull();
    leaveFlash('old', 1000);
    expect(takeFlash(1000 + FLASH_MS + 1)).toBeNull();
    leaveFlash('newer', 5000);
    flashShown('old');
    expect(takeFlash(5001)).toBe('newer');
  });
});
