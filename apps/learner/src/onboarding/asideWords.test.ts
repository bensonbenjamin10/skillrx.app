import { describe, expect, it } from 'vitest';
import { asideWords } from './asideWords';

describe('the web setup panel’s head', () => {
  it('invites her to set up the path until her goal is in', () => {
    expect(asideWords(null).title).toBe('Let’s set up your path.');
    expect(asideWords(1).title).toBe('Let’s set up your path.');
  });
  it('says the path is ready beside the first topic and the reminder, never “set up” again', () => {
    expect(asideWords(2)).toEqual({ title: 'Your path is ready.', lede: 'Your first topic is free. Read it to see how every day works.' });
    expect(asideWords(3).lede).toBe('One last step: when should Rx remind you?');
  });
});
