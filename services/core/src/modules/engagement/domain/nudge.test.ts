import { describe, expect, it } from 'vitest';
import { comebackText, nudgeOf, type NudgeInput, winBody, winTitle } from './nudge';

const work = { cards: 0, cardMinutes: 0, topic: { title: 'Diabetic ketoacidosis', minutes: 14 } };
const base: NudgeInput = { away: 0, work, win: null, next: null, comeback: true, wins: true, push: true, whatsapp: true, name: 'Dr Asha' };
const part = { kind: 'part' as const, part: 'Infectious diseases', notes: 18 };

describe('nudgeOf (R1-213, D-97): one nudge a day', () => {
  it('a plain day: the daily reminder on her channels', () => {
    expect(nudgeOf(base)).toEqual({ kind: 'reminder', push: { title: 'Your time with Rx', body: 'Dr Asha, today: Diabetic ketoacidosis · 14 min' }, whatsapp: true });
    expect(nudgeOf({ ...base, push: false })).toEqual({ kind: 'reminder', push: null, whatsapp: true });
  });

  it('day 3 and day 7 away: the comeback push instead of the reminder, never on WhatsApp', () => {
    for (const away of [3, 7]) expect(nudgeOf({ ...base, away })).toEqual({ kind: 'comeback', push: comebackText(work), whatsapp: false });
    for (const away of [2, 4, 6]) expect(nudgeOf({ ...base, away })?.kind).toBe('reminder');
  });

  it('comeback off, or no app notifications: the reminder as usual', () => {
    expect(nudgeOf({ ...base, away: 3, comeback: false })?.kind).toBe('reminder');
    expect(nudgeOf({ ...base, away: 3, push: false })).toEqual({ kind: 'reminder', push: null, whatsapp: true });
  });

  it('a comeback day with nothing to do sends nothing', () => {
    expect(nudgeOf({ ...base, away: 3, work: null })).toBeNull();
  });

  it('a win leads the reminder push; WhatsApp keeps the reminder alone', () => {
    expect(nudgeOf({ ...base, win: part })).toEqual({ kind: 'reminder', push: { title: 'Infectious diseases done', body: 'Dr Asha, today: Diabetic ketoacidosis · 14 min' }, whatsapp: true });
    expect(nudgeOf({ ...base, win: part, wins: false })?.push?.title).toBe('Your time with Rx');
  });

  it('a win with nothing to do goes alone, as a push; with wins off or no push, nothing goes', () => {
    expect(nudgeOf({ ...base, work: null, win: part, next: 'Acute kidney injury' })).toEqual({
      kind: 'win',
      push: { title: 'Infectious diseases done', body: 'All 18 notes read. Next: Acute kidney injury.' },
      whatsapp: false,
    });
    expect(nudgeOf({ ...base, work: null, win: part, wins: false })).toBeNull();
    expect(nudgeOf({ ...base, work: null, win: part, push: false })).toBeNull();
    expect(nudgeOf({ ...base, work: null })).toBeNull();
  });
});

describe('the words', () => {
  it('wins', () => {
    expect(winTitle({ kind: 'streak', days: 7 })).toBe('7 days in a row');
    expect(winBody({ kind: 'streak', days: 30 }, null)).toBe('A 30-day streak, one day at a time.');
    expect(winBody({ kind: 'part', part: 'The kidney', notes: 1 }, null)).toBe('Its one note is read.');
  });

  it('comeback names one small step', () => {
    expect(comebackText(work).body).toBe('Your plan now starts from today, so nothing has piled up. One 14-minute note: Diabetic ketoacidosis.');
    expect(comebackText({ ...work, cards: 6, cardMinutes: 2 }).body).toMatch(/Diabetic ketoacidosis, and 6 cards to recall\.$/);
    expect(comebackText({ cards: 1, cardMinutes: 1, topic: null }).body).toMatch(/ 1 card to recall, about 1 min\.$/);
  });
});
