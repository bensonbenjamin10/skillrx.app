import { describe, expect, it } from 'vitest';
import { comebackText, nudgeOf, type NudgeInput, winBody, winTitle } from './nudge';

const work = { cards: 0, cardMinutes: 0, topic: { title: 'Diabetic ketoacidosis', minutes: 14 } };
const base: NudgeInput = { away: 0, work, win: null, next: null, comeback: true, wins: true, push: true, reachable: true, whatsapp: true, name: 'Dr Asha' };
const part = { kind: 'part' as const, number: 2, part: 'Infectious diseases', notes: 18 };
const reminder = { title: 'Your time with Rx', body: 'Dr Asha, today: Diabetic ketoacidosis · 14 min' };

describe('nudgeOf (R1-213, D-97): one nudge a day', () => {
  it('a plain day: the daily reminder on her channels', () => {
    expect(nudgeOf(base)).toEqual({ kind: 'reminder', push: reminder, whatsapp: true });
    expect(nudgeOf({ ...base, push: false, reachable: false })).toEqual({ kind: 'reminder', push: null, whatsapp: true });
  });

  it('day 3 and day 7 away: the comeback push instead of the reminder, never on WhatsApp', () => {
    for (const away of [3, 7]) expect(nudgeOf({ ...base, away })).toEqual({ kind: 'comeback', push: comebackText(work), whatsapp: false });
    for (const away of [2, 4, 6]) expect(nudgeOf({ ...base, away })?.kind).toBe('reminder');
  });

  it('comeback off, push off, or no phone push reaches: the reminder as usual, WhatsApp too', () => {
    expect(nudgeOf({ ...base, away: 3, comeback: false })?.kind).toBe('reminder');
    expect(nudgeOf({ ...base, away: 3, push: false, reachable: false })).toEqual({ kind: 'reminder', push: null, whatsapp: true });
    expect(nudgeOf({ ...base, away: 7, reachable: false })).toEqual({ kind: 'reminder', push: reminder, whatsapp: true });
  });

  it('a comeback day with nothing to do sends nothing', () => {
    expect(nudgeOf({ ...base, away: 3, work: null })).toBeNull();
  });

  it('a win is a line at the head of the reminder push; WhatsApp keeps the reminder alone', () => {
    expect(nudgeOf({ ...base, win: part })).toEqual({ kind: 'reminder', push: { title: 'Your time with Rx', body: `Part 2 done: Infectious diseases. ${reminder.body}` }, whatsapp: true });
    expect(nudgeOf({ ...base, win: part, wins: false })?.push).toEqual(reminder);
    expect(nudgeOf({ ...base, win: part, reachable: false })?.push).toEqual(reminder);
  });

  it('a win with nothing to do goes alone, as a push; wins off or no phone push reaches, nothing goes', () => {
    expect(nudgeOf({ ...base, work: null, win: part, next: 'Acute kidney injury' })).toEqual({
      kind: 'win',
      push: { title: 'Part 2 done: Infectious diseases', body: 'You read all 18 notes in it. Next: Acute kidney injury.' },
      whatsapp: false,
    });
    expect(nudgeOf({ ...base, work: null, win: part, wins: false })).toBeNull();
    expect(nudgeOf({ ...base, work: null, win: part, reachable: false })).toBeNull();
    expect(nudgeOf({ ...base, work: null })).toBeNull();
  });
});

describe("Rx's line (R1-214)", () => {
  it('replaces the reminder body (after a win) and the comeback body; never a win alone or WhatsApp', () => {
    const line = 'Dr Asha, Diabetic ketoacidosis is ready, 14 min.';
    expect(nudgeOf({ ...base, line })).toEqual({ kind: 'reminder', push: { title: 'Your time with Rx', body: line }, whatsapp: true });
    expect(nudgeOf({ ...base, line, win: part })?.push?.body).toBe(`Part 2 done: Infectious diseases. ${line}`);
    expect(nudgeOf({ ...base, line, away: 3 })).toEqual({ kind: 'comeback', push: { title: 'Pick up where you are', body: line }, whatsapp: false });
    expect(nudgeOf({ ...base, line, work: null, win: part })?.push?.body).toBe('You read all 18 notes in it.');
  });
});

describe('the words', () => {
  it('wins', () => {
    expect(winTitle({ kind: 'streak', days: 7 })).toBe('A 7-day streak');
    expect(winTitle({ ...part, number: null })).toBe('Part done: Infectious diseases');
    expect(winBody({ kind: 'streak', days: 30 }, null)).toBe('30 reading days, one day at a time.');
    expect(winBody({ ...part, notes: 1 }, null)).toBe('You read its note.');
  });

  it('comeback names one small step and claims nothing about the plan', () => {
    expect(comebackText(work)).toEqual({ title: 'Pick up where you are', body: 'One 14-minute note is ready: Diabetic ketoacidosis.' });
    expect(comebackText({ ...work, cards: 6, cardMinutes: 2 }).body).toBe('One 14-minute note is ready: Diabetic ketoacidosis, and 6 cards to recall.');
    expect(comebackText({ cards: 1, cardMinutes: 1, topic: null }).body).toBe('1 card to recall, about 1 min.');
  });
});
