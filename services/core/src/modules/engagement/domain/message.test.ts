import type { Today } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { pushText, salutation, whatsappVariables, workLine, workOf } from './message';

const topic = { slug: 'ie', title: 'Infective endocarditis', chapter: { number: 1, title: 'Heart' }, highYield: true, minutes: 18, noteMinutes: 20, checks: 3, sections: [], taster: false };
const today = (over: Partial<Today>): Today =>
  ({ status: 'ready', session: { minutes: 20, recall: null, topic, questions: null, reason: '' }, recall: null, ...over }) as Today;

describe('the reminder’s words', () => {
  it('names the cards and the topic from the doctor’s real Today', () => {
    const w = workOf(today({ recall: { cards: 6, minutes: 2, answered: 0 } }))!;
    expect(pushText(salutation('Asha'), w)).toEqual({ title: 'Your time with Rx', body: 'Dr Asha, today: 6 cards (2 min) and Infective endocarditis · 18 min' });
  });
  it('cards alone when the topic is done; the topic alone when no card is due; one card is a card', () => {
    expect(workLine(workOf(today({ status: 'doneToday', session: null, recall: { cards: 1, minutes: 1, answered: 2 } }))!)).toBe('1 card (1 min)');
    expect(workLine(workOf(today({}))!)).toBe('Infective endocarditis · 18 min');
  });
  it('nothing to do (done today, recall rated, no Today) is no reminder', () => {
    expect(workOf(today({ status: 'doneToday', session: null, recall: { cards: 0, minutes: 0, answered: 8 } }))).toBeNull();
    expect(workOf(today({ status: 'pathDone', session: null }))).toBeNull();
    expect(workOf(null)).toBeNull();
  });
  it('a day the doctor set off asks nothing: no reminder, even with cards waiting; a short day is reminded as any day', () => {
    const off = { minutes: 0, set: true, resumes: '2026-12-19' };
    expect(workOf(today({ status: 'doneToday', session: null, day: off, recall: { cards: 6, minutes: 2, answered: 0 } }))).toBeNull();
    expect(workOf(today({ day: { minutes: 15, set: true, resumes: null }, recall: { cards: 6, minutes: 2, answered: 0 } }))).toMatchObject({ cards: 6, topic: { title: 'Infective endocarditis' } });
  });
  it('without a name it just says today; "Dr." typed as a name is not doubled', () => {
    expect(pushText(salutation(null), workOf(today({}))!).body).toBe('Today: Infective endocarditis · 18 min');
    expect(salutation('Dr.')).toBeNull();
  });
  it('a title typed into the name is not doubled: "Dr.Asha" and "Doctor Asha" are Dr Asha; "Drew" stays Drew', () => {
    expect(salutation('Dr.Asha')).toBe('Dr Asha');
    expect(salutation('Doctor Asha')).toBe('Dr Asha');
    expect(salutation('Drew')).toBe('Dr Drew');
  });
  it('fills the WhatsApp template’s variables, with "Doctor" when there is no name', () => {
    expect(whatsappVariables(null, workOf(today({}))!, 'https://skillrx.app/today')).toEqual({ '1': 'Doctor', '2': 'Infective endocarditis · 18 min', '3': 'https://skillrx.app/today' });
  });
});
