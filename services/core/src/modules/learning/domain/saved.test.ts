import { describe, expect, it } from 'vitest';
import { anchorKey, savedItemView, standings } from './saved';

const at = (iso: string) => new Date(iso);
const answer = (questionId: string, correct: boolean, answeredAt: string, topicSlug = 'fuo') => ({ topicSlug, questionId, correct, answeredAt: at(answeredAt) });
const q = (questionId: string, topicSlug = 'fuo') => anchorKey({ topicSlug, kind: 'question', anchorId: questionId });

describe('standings', () => {
  it('is the latest counted answer, whichever phase it came from', () => {
    const s = standings([answer('q1', false, '2026-12-01T08:00:00Z'), answer('q1', true, '2026-12-02T08:00:00Z'), answer('q2', true, '2026-12-01T08:00:00Z'), answer('q2', false, '2026-12-03T08:00:00Z')]);
    expect(s.get(q('q1'))).toBe('right');
    expect(s.get(q('q2'))).toBe('wrong');
  });

  it('does not depend on the order the answers are read in', () => {
    const s = standings([answer('q1', true, '2026-12-02T08:00:00Z'), answer('q1', false, '2026-12-01T08:00:00Z')]);
    expect(s.get(q('q1'))).toBe('right');
  });

  it('two answers with one time: the later in the list wins, as on the margin', () => {
    const same = '2026-12-01T08:00:00Z';
    expect(standings([answer('q1', true, same), answer('q1', false, same)]).get(q('q1'))).toBe('wrong');
    expect(standings([answer('q1', false, same), answer('q1', true, same)]).get(q('q1'))).toBe('right');
  });

  it('keeps the same question id in two notes apart, and leaves out a question never answered', () => {
    const s = standings([answer('q1', true, '2026-12-01T08:00:00Z', 'fuo'), answer('q1', false, '2026-12-01T08:00:00Z', 'aki')]);
    expect(s.get(q('q1', 'fuo'))).toBe('right');
    expect(s.get(q('q1', 'aki'))).toBe('wrong');
    expect(s.get(q('q9'))).toBeUndefined();
  });
});

describe('savedItemView', () => {
  const row = { id: '7b0e3c9e-5d0a-4a52-9a43-0d1f6f1f0001', kind: 'section' as const, topicSlug: 'fuo', anchorId: 'b-h1', fromBlock: 'b-3', topicTitle: 'Fever, as saved', title: 'What counts, as saved', line: 'for the viva', labelId: 'l1', createdAt: at('2026-12-01T08:00:00Z') };
  const none = new Map<string, 'right' | 'wrong'>();

  it('shows the live words while the note still has it', () => {
    const v = savedItemView(row, { topicTitle: 'Fever of unknown origin', title: 'What counts as FUO' }, new Set(['l1']), none);
    expect(v).toMatchObject({ topic: { slug: 'fuo', title: 'Fever of unknown origin' }, title: 'What counts as FUO', state: 'ok', labelId: 'l1', standing: null, anchor: 'b-h1', fromBlock: 'b-3', savedAt: '2026-12-01T08:00:00.000Z' });
  });

  it('shows the words it was saved with when the live note no longer has it', () => {
    const v = savedItemView(row, { topicTitle: 'Fever of unknown origin', title: null }, new Set(['l1']), none);
    expect(v).toMatchObject({ topic: { title: 'Fever of unknown origin' }, title: 'What counts, as saved', state: 'changed' });
  });

  it('is changed, with its saved words, when the note is not live', () => {
    expect(savedItemView(row, undefined, new Set(['l1']), none)).toMatchObject({ topic: { title: 'Fever, as saved' }, title: 'What counts, as saved', state: 'changed' });
  });

  it('reads as unlabelled while its label is deleted', () => {
    expect(savedItemView(row, undefined, new Set(), none).labelId).toBeNull();
  });

  it('a question carries its standing: not tried until a counted answer', () => {
    const question = { ...row, kind: 'question' as const, anchorId: 'q1', fromBlock: null };
    expect(savedItemView(question, undefined, new Set(), none).standing).toBe('notTried');
    expect(savedItemView(question, undefined, new Set(), new Map([[q('q1'), 'wrong' as const]])).standing).toBe('wrong');
  });
});
