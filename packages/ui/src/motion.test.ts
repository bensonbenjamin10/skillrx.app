import { describe, expect, it } from 'vitest';
import { fillDuration, joinsWeek, MOTION } from './motion';

describe('fillDuration', () => {
  it('fills from where it was', () => expect(fillDuration(10, 12, false)).toBe(MOTION.fill));
  it('is simply there on arrival, never from zero', () => expect(fillDuration(null, 12, false)).toBe(0));
  it('does not move when nothing changed', () => expect(fillDuration(12, 12, false)).toBe(0));
  it('is the end state at once with reduced motion', () => expect(fillDuration(10, 12, true)).toBe(0));
});

describe('joinsWeek', () => {
  it('pulses when today turns read while the week is on screen', () => expect(joinsWeek(false, true, false)).toBe(true));
  it('does not pulse on arrival', () => expect(joinsWeek(null, true, false)).toBe(false));
  it('does not pulse a day already read', () => expect(joinsWeek(true, true, false)).toBe(false));
  it('does not pulse with reduced motion', () => expect(joinsWeek(false, true, true)).toBe(false));
});
