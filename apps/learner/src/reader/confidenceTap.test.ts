import { describe, expect, it } from 'vitest';
import { confidenceTap, PICK_FIRST } from './confidenceTap';

describe('confidenceTap', () => {
  it('sends nothing and says why before an option is picked', () => {
    expect(confidenceTap(true)).toEqual({ send: false, say: PICK_FIRST });
    expect(PICK_FIRST).toBe('Pick an answer first');
  });
  it('sends the answer once an option is picked', () => {
    expect(confidenceTap(false)).toEqual({ send: true });
  });
});
