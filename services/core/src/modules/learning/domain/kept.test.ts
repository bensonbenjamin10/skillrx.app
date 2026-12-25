import { describe, expect, it } from 'vitest';
import { keptIn, wrongIn } from './kept';

const at = (min: number) => new Date(Date.UTC(2026, 11, 20, 10, min));
const a = (topicSlug: string, questionId: string, correct: boolean, min: number, correctOption: 'A' | 'B' | null = 'A') => ({ topicSlug, questionId, correct, correctOption, answeredAt: at(min) });
const live = (slug: string, ...ids: string[]) => ({ slug, checks: ids.map((id) => ({ id, correct: 'A' })) });

describe('what a doctor got wrong', () => {
  it('counts the latest answer to each question, in the note it was asked in', () => {
    const answers = [a('ie', 'q1', false, 1), a('ie', 'q1', true, 5), a('ie', 'q2', true, 1), a('ie', 'q2', false, 6), a('fuo', 'q1', false, 2)];
    expect(wrongIn(answers, [live('ie', 'q1', 'q2'), live('fuo', 'q1')])).toEqual([{ topicSlug: 'ie', count: 1 }, { topicSlug: 'fuo', count: 1 }]);
  });

  it('leaves out a question the note no longer asks, an answer to a since corrected question, and a note not live', () => {
    const answers = [a('ie', 'gone', false, 1), a('ie', 'q1', false, 1, 'B'), a('old', 'q1', false, 1), a('ie', 'q2', false, 1, null)];
    expect(wrongIn(answers, [live('ie', 'q1', 'q2')])).toEqual([{ topicSlug: 'ie', count: 1 }]);
  });
});

describe('the notes that hold them', () => {
  it('the most first, then by title, and the total is theirs', () => {
    const titles = new Map([['a', 'Asthma'], ['b', 'Burns'], ['c', 'Cholera']]);
    expect(keptIn([{ topicSlug: 'c', count: 2 }, { topicSlug: 'gone', count: 9 }, { topicSlug: 'b', count: 5 }, { topicSlug: 'a', count: 2 }], titles)).toEqual({
      total: 9,
      notes: [{ slug: 'b', title: 'Burns', count: 5 }, { slug: 'a', title: 'Asthma', count: 2 }, { slug: 'c', title: 'Cholera', count: 2 }],
    });
    expect(keptIn([], titles)).toEqual({ total: 0, notes: [] });
  });
});
