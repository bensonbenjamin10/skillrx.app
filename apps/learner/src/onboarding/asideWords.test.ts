import { describe, expect, it } from 'vitest';
import { asideWords } from './asideWords';

describe('the web setup panel’s head', () => {
  it('invites her to set up the path until her goal is in', () => {
    expect(asideWords(null).title).toBe('Let’s set up your path.');
    expect(asideWords(1).title).toBe('Let’s set up your path.');
  });
  it('says the path is ready beside the reminder, never “set up” again', () => {
    expect(asideWords(3)).toEqual({ title: 'Your path is ready.', lede: 'One last step: when should Rx remind you?' });
  });
});
