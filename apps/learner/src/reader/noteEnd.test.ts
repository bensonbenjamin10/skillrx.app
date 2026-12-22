import type { TodayTopic } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { countedAnswers, endHeading, endStep, missedLine, missedLink, nextNote, readToEnd } from './noteEnd';

const wrong = (confidence: 'sure' | 'guess', answeredAt: string | undefined = 'now') => ({ status: 'done' as const, correct: false, confidence, answeredAt });
const right = { status: 'done' as const, correct: true, confidence: 'sure' as const, answeredAt: 'now' };
const topic = (slug: string) => ({ slug, title: slug, minutes: 15 }) as TodayTopic;

describe('the end of a note (boards ReaderPhoneEnd, StateFinishFailed)', () => {
  it('finishes a note that was read, not one thrown to its end', () => {
    expect(readToEnd(10, 14)).toBe(false);
    expect(readToEnd(168, 14)).toBe(true);
    expect(readToEnd(2, 0)).toBe(false);
  });
  it('asks for a note flung to its end, closed and opened there again', () => {
    // The place is at the end now, but only 25 of its 14 minutes' seconds have gone by over both visits.
    const read = readToEnd(10 + 15, 14);
    expect(endStep({ finish: 'idle', atEnd: true, before: false, read, still: true })).toBe('ask');
    expect(endStep({ finish: 'idle', atEnd: true, before: false, read })).toBe('ask');
  });
  it('waits a moment at the end of a note she read, stops when she scrolls away, and sends once', () => {
    const at = { finish: 'idle' as const, atEnd: true, before: false, read: true };
    expect(endStep(at)).toBe('wait');
    expect(endStep({ ...at, atEnd: false })).toBe('stop');
    for (const finish of ['sending', 'failed', 'done'] as const) expect(endStep({ ...at, finish })).toBe('none');
    // Opened at its end and not touched: it asks.
    expect(endStep({ ...at, still: true })).toBe('ask');
  });
  it('never asks in a note finished before', () => {
    expect(endStep({ finish: 'idle', atEnd: true, before: true, read: false, still: true })).toBe('wait');
  });
  it('goes by the first answer to a check, and knows which are from another day', () => {
    const answers = { 'note:q1': { ...right, attemptId: '', chosen: 'A' as const }, 'note:q2': { ...wrong('guess'), attemptId: '', chosen: 'A' as const }, 'warmup:q3': { ...wrong('sure'), attemptId: '', chosen: 'A' as const } };
    const counted = countedAnswers(answers, [{ questionId: 'q1', phase: 'note', correct: false, confidence: 'sure' }]);
    expect(counted).toHaveLength(2);
    expect(missedLine(2, counted)).toBe('Both you missed come back in recall, first the one you were sure of.');
  });
  it('says what the server counted', () => {
    expect(endHeading({ checksAnswered: 6, checksRight: 4 })).toBe('Read, 4 of 6 right');
    expect(endHeading({ checksAnswered: 0, checksRight: 0 })).toBe('Read');
  });
  it('says when the missed ones come back, the sure ones first only when they are some of them', () => {
    expect(missedLine(2, [wrong('sure'), right, wrong('guess')])).toBe('Both you missed come back tomorrow, first the one you were sure of.');
    expect(missedLine(2, [wrong('guess'), wrong('guess')])).toBe('Both you missed come back tomorrow.');
    expect(missedLine(1, [wrong('sure')])).toBe('The one you missed comes back tomorrow.');
    expect(missedLine(3, [wrong('sure'), wrong('sure'), wrong('guess')])).toBe('The 3 you missed come back tomorrow, first the ones you were sure of.');
    expect(missedLine(0, [right])).toBeNull();
  });
  it('promises no day for one answered on another day, or that this device does not hold', () => {
    expect(missedLine(1, [{ ...wrong('sure'), answeredAt: undefined }])).toBe('The one you missed comes back in recall.');
    expect(missedLine(2, [wrong('sure')])).toBe('Both you missed come back in recall.');
  });
  it('names the way back to them', () => {
    expect(missedLink(1)).toBe('Go back to the one you missed');
    expect(missedLink(2)).toBe('Go back to the 2 you missed');
  });
  it('offers what Today offers next, never the note just read', () => {
    expect(nextNote({ status: 'ready', session: { topic: topic('b') } as never, next: null }, 'a')).toMatchObject({ line: 'Today’s note is next', topic: { slug: 'b' } });
    expect(nextNote({ status: 'ready', session: { topic: topic('a') } as never, next: null }, 'a')).toBeNull();
    expect(nextNote({ status: 'doneToday', session: null, next: topic('c') }, 'a')?.topic.slug).toBe('c');
    expect(nextNote({ status: 'dayOff', session: null, next: topic('c') }, 'a')?.line).toBe('Next on your path');
    expect(nextNote({ status: 'pathDone', session: null, next: null }, 'a')).toBeNull();
    expect(nextNote(null, 'a')).toBeNull();
  });
});
