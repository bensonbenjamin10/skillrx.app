import { describe, expect, it } from 'vitest';
import { emphasis } from './emphasis';

describe('emphasis', () => {
  it('sets the minutes, the count and the date in bold, and keeps every word', () => {
    const line = 'At 30 min a day you finish all 173 notes by Sun 16 May 2027, about 17 months before your exit exam.';
    const parts = emphasis(line);
    expect(parts.map((p) => p.text).join('')).toBe(line);
    expect(parts.filter((p) => p.strong).map((p) => p.text)).toEqual(['30 min', '173', 'Sun 16 May 2027', '17']);
  });

  it('a line with no number is one plain part', () => {
    expect(emphasis('finishes before it')).toEqual([{ text: 'finishes before it', strong: false }]);
  });
});
