import type { Today } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { dayOffWords, sessionKicker } from './dayOff';

const topic = { slug: 'aki', title: 'Acute kidney injury', chapter: { number: 1, title: 'Kidney' }, highYield: true, minutes: 14, noteMinutes: 14, checks: 3, sections: [], taster: false };
const week = (active = false, off = true) => ({
  days: ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'].map((date) => ({ date, active: date === '2026-12-18' ? active : false, off: date === '2026-12-18' ? off : false })),
  streak: 4,
});
const base = (over: Partial<Today> = {}): Today =>
  ({
    status: 'dayOff',
    date: '2026-12-18',
    dailyMinutes: 30,
    next: topic,
    recall: { cards: 4, minutes: 3, answered: 0 },
    week: week(),
    day: { minutes: 0, set: true, resumes: '2026-12-19' },
    ...over,
  }) as Today;

describe('Today on a day off (D-53)', () => {
  it('two offers: recall and the head start; tomorrow is said', () => {
    const w = dayOffWords(base(), true);
    expect(w.body).toBe('No reading is set for today. Your plan picks up tomorrow.');
    expect(w.rx).toBe('Tomorrow: Acute kidney injury, about 14 min. Want a head start?');
    expect(w.recall).toEqual({ label: 'Recall 4 cards', hint: 'about 3 minutes' });
    expect(w.readAhead).toBe(true);
  });

  it('no free reading left: no head start, recall stays', () => {
    const w = dayOffWords(base(), false);
    expect(w.rx).toBe('Tomorrow: Acute kidney injury, about 14 min.');
    expect(w.readAhead).toBe(false);
    expect(w.recall?.label).toBe('Recall 4 cards');
  });

  it('one card is "card"; no cards, no recall offer', () => {
    expect(dayOffWords(base({ recall: { cards: 1, minutes: 1, answered: 0 } }), true).recall).toEqual({ label: 'Recall 1 card', hint: 'about 1 minute' });
    expect(dayOffWords(base({ recall: null }), true).recall).toBeNull();
  });

  it('a run of days off names the day the plan picks up', () => {
    const w = dayOffWords(base({ day: { minutes: 0, set: true, resumes: '2026-12-21' } }), true);
    expect(w.body).toBe('No reading is set for today. Your plan picks up on Mon 21 Dec.');
    expect(w.rx).toBe('Next, on Mon 21 Dec: Acute kidney injury, about 14 min. Want a head start?');
  });

  it('after reading ahead it stays a day off', () => {
    const w = dayOffWords(base({ week: week(true), recall: null }), true);
    expect(w.body).toBe('You read ahead today. Your plan picks up tomorrow.');
  });

  it('a tick from recall alone is not reading ahead', () => {
    expect(dayOffWords(base({ week: week(true), recall: { cards: 0, minutes: 0, answered: 4 } }), true).body).toMatch(/^No reading is set/);
  });

  it('nothing ahead before the exam: no day named', () => {
    expect(dayOffWords(base({ day: { minutes: 0, set: true, resumes: null }, next: null }), true)).toMatchObject({ body: 'No reading is set for today.', rx: null });
  });
});

describe('the session kicker on a set day', () => {
  it('short, long, equal and unset', () => {
    expect(sessionKicker({ dailyMinutes: 30, day: { minutes: 15, set: true, resumes: null } })).toEqual({ text: 'Today’s session · a short day', spoken: 'Today’s session, a short day: you set 15 minutes.' });
    expect(sessionKicker({ dailyMinutes: 30, day: { minutes: 60, set: true, resumes: null } }).text).toBe('Today’s session · a long day');
    expect(sessionKicker({ dailyMinutes: 30, day: { minutes: 30, set: true, resumes: null } }).text).toBe('Today’s session');
    expect(sessionKicker({ dailyMinutes: 30, day: { minutes: 15, set: false, resumes: null } }).text).toBe('Today’s session');
    expect(sessionKicker({ dailyMinutes: 30 }).text).toBe('Today’s session');
  });
});
