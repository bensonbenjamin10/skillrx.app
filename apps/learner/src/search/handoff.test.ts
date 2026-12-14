import { describe, expect, it } from 'vitest';
import { handWords, takeAsk, takeWords } from './handoff';

describe('handoff', () => {
  it('hands words once, with no ask by default', () => {
    handWords('ferritin');
    expect(takeWords()).toBe('ferritin');
    expect(takeAsk()).toBe(false);
    expect(takeWords()).toBe('');
  });
  it('hands the ask after the words, once', () => {
    handWords('310', true);
    expect(takeWords()).toBe('310');
    expect(takeAsk()).toBe(true);
    expect(takeAsk()).toBe(false);
    expect(takeWords()).toBe('');
  });
  it('opened with nothing handed: no words, no ask', () => {
    expect(takeWords()).toBe('');
    expect(takeAsk()).toBe(false);
  });
});
