import type { Question } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { Answer } from '../useAnswers';
import { checkAgain, checkOption, checkSent, checkSet, checkView, endsWithTurn, itemsOf, landed, ownAnswer, rightOption, SAID, VERDICT, withCheck, withoutCheck, type Check } from './checks';
import { composerOf, stopped, withTurn, type Conversation, type Turn } from './conversation';

const turn = (askId: string, startedAt: number, over: Partial<Turn> = {}): Turn => ({ askId, question: 'Why?', ask: null, failure: null, startedAt, ...over });
const convo = (turns: Turn[] = [], checks: Check[] = []): Conversation => ({ picked: { anchor: { block: 'b1' }, quote: 'Ferritin' }, openers: [], check: null, turns, checks, draft: '', spent: false });
const opened = (c: Conversation, id: string, at: number, questionId = 'q1') => withCheck(c, { id, questionId, said: SAID.opening, at });
const answer = (over: Partial<Answer> = {}): Answer => ({ attemptId: 'a2', chosen: 'B', confidence: 'sure', status: 'done', correct: false, correctOption: 'C', ...over });
const order = (c: Conversation) => itemsOf(c).map((i) => i.id);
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
  it('is drawn in the order things happened, and stays there as more is asked', () => {
    let c = opened(convo([turn('t1', 10)]), 'k1', 20);
    c = withTurn(c, turn('t2', 30));
    c = opened(c, 'k2', 40, 'q2');
    expect(order(c)).toEqual(['t1', 'k1', 't2', 'k2']);
    expect(itemsOf(opened(convo(), 'k1', 5)).map((i) => `${i.kind}:${i.id}`)).toEqual(['check:k1']);
  });
  it('never moves under a question asked after it: not when the question before it was stopped, nor when a failed one is asked again (review M3)', () => {
    // Asked, stopped, then a check, then a new question.
    let c = withTurn(convo([turn('t1', 10)]), turn('t2', 20));
    c = stopped(c, 't2');
    c = opened(c, 'k1', 30);
    c = withTurn(c, turn('t3', 40));
    expect(order(c)).toEqual(['t1', 'k1', 't3']);
    // A failed question, a check opened from the earlier answer, then the question asked again: the new turn takes the failed one's place at its own, later, time.
    let d = withTurn(convo([turn('t1', 10)]), turn('t2', 20, { failure: 'busy' }));
    d = opened(d, 'k2', 30);
    d = withTurn(d, turn('t4', 40));
    expect(order(d)).toEqual(['t1', 'k2', 't4']);
    expect(endsWithTurn(d)).toBe(true);
  });
  it('"Ask next" follows Rx’s answer only while that answer is the last thing said', () => {
    expect(endsWithTurn(convo())).toBe(true);
    expect(endsWithTurn(convo([turn('t1', 10)]))).toBe(true);
    expect(endsWithTurn(opened(convo([turn('t1', 10)]), 'k1', 20))).toBe(false);
  });
  it('asked for again while unanswered, the earlier card goes; an answered one stays', () => {
    const twice = opened(opened(convo(), 'k1', 1), 'k2', 2);
    expect(twice.checks.map((k) => k.id)).toEqual(['k2']);
    const kept = opened(checkSent(opened(convo(), 'k1', 1), 'k1', 'a1'), 'k2', 2);
    expect(kept.checks.map((k) => k.id)).toEqual(['k1', 'k2']);
    expect(opened(opened(convo(), 'k1', 1), 'k2', 2, 'q2').checks).toHaveLength(2);
  });
  it('closes on undo only while the doctor has not answered it', () => {
    const c = opened(convo(), 'k1', 1);
    expect(withoutCheck(c, 'k1').checks).toEqual([]);
    expect(withoutCheck(checkSent(c, 'k1', 'a1'), 'k1').checks).toHaveLength(1);
    // Answered, then "Try again": it was answered, so it still stays.
    expect(withoutCheck(checkAgain(checkSent(c, 'k1', 'a1'), 'k1'), 'k1').checks).toHaveLength(1);
    expect(withoutCheck(c, 'other').checks).toHaveLength(1);
  });
  it('makes the composer offer a follow-up', () => {
    expect(composerOf(convo(), 3, true).placeholder).toBe('Ask about this…');
    expect(composerOf(opened(convo(), 'k1', 1), 3, true).placeholder).toBe('Ask a follow-up…');
  });
});

describe('what a check shows', () => {
  const fresh = opened(convo(), 'k1', 1).checks[0]!;
  const sent = (mine = 'a2', over: Partial<Check> = {}): Check => ({ ...fresh, mine, sent: true, ...over });
  const shows = (check: Check, live: Answer | undefined) => checkView(check, ownAnswer(check, live));
  it('a fresh question, whatever was answered earlier in the note', () => {
    expect(shows(fresh, undefined)).toBe('open');
    // Read back from the server (no attempt id), or answered in the note's own card while the check is open.
    expect(shows(fresh, answer({ attemptId: '' }))).toBe('open');
    expect(shows(fresh, answer({ attemptId: 'a9', correct: true }))).toBe('open');
  });
  it('follows its own pick: on its way, kept after a failed send, then the server’s verdict', () => {
    expect(shows(sent(), answer({ status: 'sending' }))).toBe('sending');
    expect(shows(sent(), answer({ status: 'failed' }))).toBe('failed');
    expect(shows(sent(), answer({ correct: true }))).toBe('right');
    expect(shows(sent(), answer())).toBe('wrong');
    expect(shows(sent('a2', { why: true }), answer())).toBe('why');
    expect(shows(sent('a2', { why: true }), answer({ correct: true }))).toBe('right');
  });
  it('a pick that never got a verdict leaves the question open: refused at the limit, or lost to a pick already on its way', () => {
    // At the limit the reader puts back the answer the server graded before (or none).
    expect(shows(sent(), undefined)).toBe('open');
    expect(shows(sent(), answer({ attemptId: '' }))).toBe('open');
    // Another pick of the same question was in flight: this one was not sent.
    expect(shows(sent(), answer({ attemptId: 'a9', status: 'sending' }))).toBe('open');
  });
  it('keeps its verdict when the same question is answered again elsewhere (review M1)', () => {
    const wrong = answer();
    // The verdict lands and is kept on the card.
    expect(landed([sent()], () => wrong)).toEqual([['k1', wrong]]);
    expect(landed([sent()], () => answer({ status: 'sending' }))).toEqual([]);
    expect(landed([sent('a2', { result: wrong })], () => wrong)).toEqual([]);
    expect(landed([fresh], () => wrong)).toEqual([]);
    const first = checkSet(checkSent(opened(convo(), 'k1', 1), 'k1', 'a2'), 'k1', { result: wrong, why: true }).checks[0]!;
    // A second card of the same question is answered right: the first still says what it said.
    const right = answer({ attemptId: 'a3', chosen: 'C', correct: true });
    expect(shows(first, right)).toBe('why');
    expect(ownAnswer(first, right)).toBe(wrong);
    expect(shows(sent('a3'), right)).toBe('right');
  });
  it('"Try again" is a fresh question, and its new pick is followed', () => {
    const wrong = answer();
    const again = checkAgain(checkSet(checkSent(opened(convo(), 'k1', 1), 'k1', 'a2'), 'k1', { result: wrong, why: true }), 'k1');
    expect(again.checks[0]).toMatchObject({ mine: null, result: null, why: false, tries: 1, sent: true });
    expect(shows(again.checks[0]!, wrong)).toBe('open');
    const next = checkSent(again, 'k1', 'a3').checks[0]!;
    expect(shows(next, answer({ attemptId: 'a3', status: 'sending' }))).toBe('sending');
    expect(shows(next, answer({ attemptId: 'a3', correct: true }))).toBe('right');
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
