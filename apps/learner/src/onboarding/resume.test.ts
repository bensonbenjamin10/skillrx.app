import { describe, expect, it } from 'vitest';
import { hrefFor } from './resume';

describe('hrefFor', () => {
  it('sends a doctor with a saved plan to Today', () => expect(hrefFor('done')).toBe('/today'));
  it('sends every other signed-in doctor to the opening (ADR-0034)', () => {
    expect(hrefFor('stage')).toBe('/start');
    expect(hrefFor('goal')).toBe('/start');
  });
});
