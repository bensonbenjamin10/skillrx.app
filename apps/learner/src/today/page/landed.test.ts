import { describe, expect, it } from 'vitest';
import { finishedNote, landed, LANDS_WITHIN_MS, landingNote } from './landed';

describe('a finished note on its way to Today', () => {
  it('waits for Today, for a moment, until it has landed', () => {
    expect(landingNote(0)).toBeNull();
    finishedNote('fuo', 1000);
    expect([landingNote(1000), landingNote(1500)]).toEqual(['fuo', 'fuo']);
    expect(landingNote(1001 + LANDS_WITHIN_MS)).toBeNull();
    finishedNote('fuo', 1000);
    landed();
    expect(landingNote(1000)).toBeNull();
  });
});
