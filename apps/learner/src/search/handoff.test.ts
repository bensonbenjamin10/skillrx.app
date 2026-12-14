import { describe, expect, it } from 'vitest';
import { handWords, takeHanded } from './handoff';

describe('handoff', () => {
  it('hands words once, with no ask by default', () => {
    handWords('ferritin');
    expect(takeHanded()).toEqual({ words: 'ferritin', ask: false });
    expect(takeHanded()).toEqual({ words: '', ask: false });
  });
  it('hands the ask with the words, in one read', () => {
    handWords('310', true);
    expect(takeHanded()).toEqual({ words: '310', ask: true });
    expect(takeHanded()).toEqual({ words: '', ask: false });
  });
});
