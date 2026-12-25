import type { Today } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { recallLabel, sessionWords } from './session';

const topic = { slug: 'fuo', title: 'Fever of unknown origin', chapter: { number: 1, title: 'C' }, highYield: true, minutes: 10, noteMinutes: 10, checks: 6, sections: [], taster: true };
const session = (p: Partial<NonNullable<Today['session']>> = {}) => ({ minutes: 10, recall: null, topic, questions: null, reason: 'r', ...p });
const base = { session: session(), left: null, recall: null, firstDay: false, listening: false };

describe('the words of Today’s ink card (ADR-0045)', () => {
  it('a note not begun: its time and checks, then its name', () => {
    expect(sessionWords(base)).toEqual({ title: '10 min, 6 checks inside', line: 'Fever of unknown origin', note: null, start: 'Read today’s note', recall: null, progress: null });
    expect(sessionWords({ ...base, session: session({ topic: { ...topic, checks: 1 } }) }).title).toBe('10 min, 1 check inside');
    expect(sessionWords({ ...base, session: session({ topic: { ...topic, checks: 0 } }) }).title).toBe('10 min');
    expect(sessionWords({ ...base, firstDay: true }).start).toBe('Read my first note');
  });
  it('a note she is part-way through: what is left, and where she stopped', () => {
    const w = sessionWords({ ...base, left: { minutes: 4, section: 'India: TB first' } });
    expect(w).toMatchObject({ title: 'About 4 min left', line: 'Fever of unknown origin. At “India: TB first”.', start: 'Carry on reading', progress: 0.6 });
    expect(sessionWords({ ...base, left: { minutes: 10, section: null } })).toMatchObject({ line: 'Fever of unknown origin', progress: 0.04 });
    expect(sessionWords({ ...base, left: { minutes: 4, section: null }, listening: true }).start).toBe('Resume listening');
  });
  it('cards due are offered by number and time; done ones are said', () => {
    expect(sessionWords({ ...base, session: session({ recall: { cards: 5, minutes: 2 } }), recall: { cards: 5, minutes: 2, answered: 1 } })).toMatchObject({ recall: 'Recall 5 cards, 2 min', note: null });
    expect(sessionWords({ ...base, recall: { cards: 0, minutes: 0, answered: 5 } }).note).toBe('Today’s recall is done.');
    expect(recallLabel({ cards: 1, minutes: 1 })).toBe('Recall 1 card, 1 min');
  });
});
