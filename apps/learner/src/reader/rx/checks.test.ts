import type { Question } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { Answer } from '../useAnswers';
import { answerId, checkAgain, checkOption, checkSet, checkView, itemsOf, rightOption, SAID, VERDICT, withCheck, withoutCheck, type Check } from './checks';
import { composerOf, type Conversation, type Turn } from './conversation';

const turn = (askId: string): Turn => ({ askId, question: 'Why?', ask: null, failure: null, startedAt: 0 });
const convo = (turns: Turn[] = [], checks: Check[] = []): Conversation => ({ picked: { anchor: { block: 'b1' }, quote: 'Ferritin' }, openers: [], check: null, turns, checks, draft: '', spent: false });
const opened = (c: Conversation, id: string, questionId = 'q1', base: string | null = null) => withCheck(c, { id, questionId, said: SAID.opening, base });
const answer = (over: Partial<Answer> = {}): Answer => ({ attemptId: 'a2', chosen: 'B', confidence: 'sure', status: 'done', correct: false, correctOption: 'C', ...over });
const q = {
  id: 'q1',
  stem: [{ text: 'Which is it?' }],
  options: [
    { key: 'A', text: [{ text: 'Lymphoma' }] },
    { key: 'B', text: [{ text: 'Tuberculosis' }] },
    { key: 'C', text: [{ text: 'Adult ' }, { text: 'Still’s disease.', bold: true }] },
    { key: 'D', text: [{ text: 'Drug fever' }] },
  ],
  correct: 'C',
} as unknown as Question;

describe('a check in the conversation', () => {
  it('is drawn after the turns that were there when it was opened, and stays there as more are asked', () => {
    let c = opened(convo([turn('t1')]), 'k1');
    c = { ...c, turns: [...c.turns, turn('t2')] };
    c = opened(c, 'k2', 'q2');
    expect(itemsOf(c).map((i) => i.id)).toEqual(['t1', 'k1', 't2', 'k2']);
    expect(itemsOf(opened(convo(), 'k1')).map((i) => `${i.kind}:${i.id}`)).toEqual(['check:k1']);
  });
  it('still shows when the turn it followed has gone (a stopped ask)', () => {
    const c = { ...opened(convo([turn('t1'), turn('t2')]), 'k1'), turns: [turn('t1')] };
    expect(itemsOf(c).map((i) => i.id)).toEqual(['t1', 'k1']);
  });
  it('asked for again while unanswered, the earlier card goes; an answered one stays', () => {
    const twice = opened(opened(convo(), 'k1'), 'k2');
    expect(twice.checks.map((k) => k.id)).toEqual(['k2']);
    const kept = opened(checkSet(opened(convo(), 'k1'), 'k1', { sent: true }), 'k2');
    expect(kept.checks.map((k) => k.id)).toEqual(['k1', 'k2']);
    expect(opened(opened(convo(), 'k1'), 'k2', 'q2').checks).toHaveLength(2);
  });
  it('closes on undo only while the doctor has not answered it', () => {
    const c = opened(convo(), 'k1');
    expect(withoutCheck(c, 'k1').checks).toEqual([]);
    expect(withoutCheck(checkSet(c, 'k1', { sent: true }), 'k1').checks).toHaveLength(1);
    expect(withoutCheck(c, 'other').checks).toHaveLength(1);
  });
  it('makes the composer offer a follow-up', () => {
    expect(composerOf(convo(), 3, true).placeholder).toBe('Ask about this…');
    expect(composerOf(opened(convo(), 'k1'), 3, true).placeholder).toBe('Ask a follow-up…');
  });
});

describe('what a check shows', () => {
  const check = (over: Partial<Check> = {}): Check => ({ ...opened(convo(), 'k1').checks[0]!, ...over });
  it('a fresh question until a newer answer than the one it began with is there', () => {
    expect(checkView(check(), undefined)).toBe('open');
    // Answered earlier in the note (read back from the server, with no attempt id): still a fresh question here.
    const before = answer({ attemptId: '' });
    expect(checkView(check({ base: answerId(before) }), before)).toBe('open');
    expect(checkView(check({ base: answerId(before) }), answer({ attemptId: 'a2', status: 'sending' }))).toBe('sending');
  });
  it('follows the pick: on its way, kept after a failed send, then the server’s verdict', () => {
    expect(checkView(check(), answer({ status: 'sending' }))).toBe('sending');
    expect(checkView(check(), answer({ status: 'failed' }))).toBe('failed');
    expect(checkView(check(), answer({ correct: true }))).toBe('right');
    expect(checkView(check(), answer())).toBe('wrong');
    expect(checkView(check({ why: true }), answer())).toBe('why');
    expect(checkView(check({ why: true }), answer({ correct: true }))).toBe('right');
  });
  it('a pick the server refused at the limit is dropped: the question is open again', () => {
    expect(checkView(check({ sent: true }), undefined)).toBe('open');
  });
  it('"Try again" is a fresh question from the answer there is now', () => {
    const wrong = answer();
    const c = checkAgain(checkSet(opened(convo(), 'k1'), 'k1', { sent: true, why: true }), 'k1', answerId(wrong));
    expect(c.checks[0]).toMatchObject({ base: 'a2', why: false, tries: 1, sent: true });
    expect(checkView(c.checks[0]!, wrong)).toBe('open');
    expect(checkView(c.checks[0]!, answer({ attemptId: 'a3', correct: true }))).toBe('right');
  });
});

describe('a check’s options and words', () => {
  it('a wrong pick shows only itself: the right option is not marked until the doctor asks why', () => {
    const a = answer();
    expect((['A', 'B', 'C', 'D'] as const).map((k) => checkOption('wrong', k, a, null, 'C'))).toEqual(['other', 'wrongPick', 'other', 'other']);
    expect((['A', 'B', 'C', 'D'] as const).map((k) => checkOption('why', k, a, null, 'C'))).toEqual(['other', 'wrongPick', 'answer', 'other']);
  });
  it('before the verdict only the pick shows; a right pick is marked', () => {
    expect(checkOption('open', 'A', answer(), 'A', 'C')).toBe('picked');
    expect(checkOption('open', 'B', answer(), 'A', 'C')).toBe('idle');
    expect(checkOption('sending', 'B', answer({ status: 'sending' }), null, 'C')).toBe('picked');
    expect(checkOption('right', 'C', answer({ chosen: 'C', correct: true }), null, 'C')).toBe('rightPick');
  });
  it('names the right option in words, by the server’s verdict, with one full stop', () => {
    expect(rightOption(q, answer())).toBe('Adult Still’s disease');
    expect(VERDICT.right(q, answer({ chosen: 'C', correct: true, correctOption: undefined }))).toBe('Right. Adult Still’s disease.');
    expect(VERDICT.why(q, answer({ correctOption: 'A' }))).toBe('It’s Lymphoma.');
    // Read back from another device without the server's key: the note's own.
    expect(VERDICT.why(q, answer({ correctOption: undefined }))).toBe('It’s Adult Still’s disease.');
  });
  it('a wrong verdict never names the answer', () => {
    expect(`${VERDICT.wrong} ${VERDICT.wrongNext}`).toBe('Not quite. Have another look, or see why.');
  });
});
