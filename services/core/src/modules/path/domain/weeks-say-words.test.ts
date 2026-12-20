import { describe, expect, it } from 'vitest';
import { MinuteWindow } from './minute-window';
import { askLine, busyLine, cannotLine, firstOffer, goalLine, inSentence, yearOf } from './weeks-say-words';
import { examplesOf } from './weeks-view';

const W = { today: '2026-12-12', from: '2026-12-13', to: '2027-03-14' };

describe('Rx’s lines when she types (board PlanStates)', () => {
  it('one more thing', () => {
    expect(askLine('days', 'nights', 0)).toBe('Which nights?');
    expect(askLine('days', null, 0)).toBe('Which days?');
    expect(askLine('minutes', null, 3)).toBe('How long on those days?');
    expect(askLine('minutes', 'nights', 1)).toBe('How long on that night?');
  });

  it('that is her goal, not her weeks', () => {
    expect(goalLine('exam', 6, 2027)).toBe('A new exam date changes your whole goal, so it goes through Your goal. Choose June 2027 there.');
    expect(goalLine('exam', null, null)).toBe('A new exam date changes your whole goal, so it goes through Your goal.');
    expect(goalLine('stage', null, null)).toBe('Your stage is part of your goal, so it changes in Your goal.');
    expect(goalLine('daily', null, null)).toMatch(/^Your daily time is part of your goal/);
    // A month with no year is the next one to come.
    expect([yearOf(6, '2026-12-12'), yearOf(12, '2026-12-12'), yearOf(1, '2026-12-12'), yearOf(7, '2026-06-30')]).toEqual([2027, 2027, 2027, 2026]);
  });

  it('not something Rx can change yet', () => {
    expect(cannotLine('oneSubject', W, 'Neurology')).toBe('I can’t make a plan of one subject yet. I can put neurology first, give you days off, or shorten busy days.');
    expect(cannotLine('oneSubject', W, null)).toBe('I can’t make a plan of one subject yet. I can put a subject first, give you days off, or shorten busy days.');
    expect(cannotLine('other', W, null)).toBe('I can’t change that yet. I can put a topic or subject first, give you days off, or shorten busy days.');
    expect(cannotLine('outsideWindow', W, null)).toBe('I can only change days from tomorrow to Sun 14 Mar.');
    // Tomorrow alone, and no day left before the exam (review L3).
    expect(cannotLine('outsideWindow', { ...W, to: W.from }, null)).toBe('I can only change tomorrow now.');
    expect(cannotLine('outsideWindow', { ...W, to: W.today }, null)).toBe('There is no day left to change before your exam.');
    expect(cannotLine('tooMany', W, null)).toMatch(/more separate days/);
    expect(firstOffer('Neurology')).toBe('Neurology first');
    expect([inSentence('Neurology'), inSentence('GI and liver'), inSentence('HIV medicine'), inSentence('Infectious diseases')]).toEqual(['neurology', 'GI and liver', 'HIV medicine', 'infectious diseases']);
  });

  it('busy: this minute, or the day’s requests are used', () => {
    expect(busyLine(false)).toBe('Rx is busy. Try again in a minute.');
    expect(busyLine(true)).toBe('Rx has read 20 requests for you today. Pick from the choices, or type again tomorrow.');
  });
});

describe('what she could type, on her own dates', () => {
  it('the board’s three on the board’s day', () => {
    expect(examplesOf(W, [{ title: 'Core' }, { title: 'Neurology' }])).toEqual(['Nights Tue 15 to Thu 17 Dec', 'A day off on Fri 18 Dec', 'Neurology first, my posting starts 21 Dec']);
  });
  it('a long part title is passed over for a later subject short enough for a phone’s chip, or left out', () => {
    const long = { title: 'Cardinal Manifestations and Presentation of Diseases' };
    expect(examplesOf(W, [{ title: 'Core' }, long, { title: 'Neurology' }])[2]).toBe('Neurology first, my posting starts 21 Dec');
    expect(examplesOf(W, [{ title: 'Core' }, long])).toHaveLength(2);
  });
  it('next week is the week after today’s, whatever today is; an example whose days cannot be set is left out', () => {
    // A Monday: next week's Tuesday is eight days on.
    expect(examplesOf({ today: '2026-12-14', from: '2026-12-15', to: '2027-03-14' }, [{ title: 'Core' }])).toEqual(['Nights Tue 22 to Thu 24 Dec', 'A day off on Fri 25 Dec']);
    // A Sunday: tomorrow starts next week.
    expect(examplesOf({ today: '2026-12-13', from: '2026-12-14', to: '2027-03-14' }, [])[0]).toBe('Nights Tue 15 to Thu 17 Dec');
    // The exam is close: only the days up to it.
    expect(examplesOf({ today: '2026-12-12', from: '2026-12-13', to: '2026-12-16' }, [{ title: 'Core' }, { title: 'Neurology' }])).toEqual([]);
    expect(examplesOf({ today: '2026-12-12', from: '2026-12-13', to: '2026-12-18' }, [{ title: 'Core' }, { title: 'Neurology' }])).toEqual(['Nights Tue 15 to Thu 17 Dec', 'A day off on Fri 18 Dec']);
  });
});

describe('a doctor’s requests in one minute', () => {
  it('holds the limit, forgets after a minute, and keeps doctors apart', () => {
    const w = new MinuteWindow(2);
    expect([w.take('a', 0), w.take('a', 1000), w.take('a', 2000), w.take('b', 2000)]).toEqual([true, true, false, true]);
    // A refused one is not recorded: the first frees its place a minute after it was taken.
    expect([w.take('a', 60_001), w.take('a', 60_002)]).toEqual([true, false]);
  });
});
