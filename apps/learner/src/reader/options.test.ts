import { describe, expect, it } from 'vitest';
import { moreLink, othersLine, optionSaid, verdictLine } from './options';

describe('an answer option read by a screen reader', () => {
  const text = [{ text: 'S. aureus', italic: true as const }];
  it('says its letter and words, then how it fared, which the row only draws', () => {
    expect(optionSaid('B', text, 'idle')).toBe('B. S. aureus');
    expect(optionSaid('B', text, 'picked')).toBe('B. S. aureus');
    expect(optionSaid('B', text, 'other')).toBe('B. S. aureus');
    expect(optionSaid('B', text, 'answer')).toBe('B. S. aureus, the right answer');
    expect(optionSaid('B', text, 'rightPick')).toBe('B. S. aureus, your answer, right');
    expect(optionSaid('B', text, 'wrongPick')).toBe('B. S. aureus, your answer, not right');
  });
});

describe('the verdict in the note (board ReaderPhoneAnswered)', () => {
  it('names the right option either way, and the link says what is behind it', () => {
    expect(verdictLine(false, 'B')).toBe('Not quite. It’s B.');
    expect(verdictLine(true, 'B')).toBe('Right. It’s B.');
    expect(moreLink(false, 'A', false)).toBe('Why A felt right, and more');
    expect(moreLink(true, 'B', false)).toBe('The clue and the other options');
  });
  it('the link names how others answered only when that is there, and whose answers they are (R1-270)', () => {
    expect(moreLink(false, 'A', true)).toBe('Why A felt right, and how others answered');
    expect(moreLink(true, 'B', true)).toBe('The clue, and how others answered');
    expect(othersLine({ group: 'year', year: 2, about: 210, shares: [] })).toBe('First answers from about 210 residents in year 2');
    expect(othersLine({ group: 'all', year: null, about: 60, shares: [] })).toBe('First answers from about 60 doctors on SkillRx');
  });
});
