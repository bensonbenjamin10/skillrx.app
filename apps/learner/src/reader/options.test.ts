import { describe, expect, it } from 'vitest';
import { moreLink, optionSaid, verdictLine } from './options';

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
    expect(moreLink(false, 'A')).toBe('Why A felt right, and more');
    expect(moreLink(true, 'B')).toBe('The clue and the other options');
  });
});
