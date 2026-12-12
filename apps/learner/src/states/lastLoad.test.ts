import { beforeEach, describe, expect, it } from 'vitest';
import { forgetLoads, keepLoad, lastLoad } from './lastLoad';

describe('what a tab last showed', () => {
  beforeEach(forgetLoads);

  it('gives back what the same doctor saw', () => {
    keepLoad('library', 'doctor-1', { notes: 5 });
    expect(lastLoad('library', 'doctor-1')).toEqual({ notes: 5 });
    expect(lastLoad('today', 'doctor-1')).toBeNull();
  });

  it('never shows one doctor another’s, and keeps nothing while signed out', () => {
    keepLoad('library', 'doctor-1', { notes: 5 });
    expect(lastLoad('library', 'doctor-2')).toBeNull();
    expect(lastLoad('library', null)).toBeNull();
    keepLoad('today', null, { x: 1 });
    expect(lastLoad('today', null)).toBeNull();
  });
});
