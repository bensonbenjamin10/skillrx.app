import type { WeeksPreview, WeeksSaid, WeeksSettings } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { saidCard, settingsLine } from './plan.tools';

const nights: WeeksSettings = { days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 15 }, { from: '2026-12-18', to: '2026-12-18', minutes: 0 }], first: { kind: 'part', title: 'Neurologic Disorders' } };
const card = (said: WeeksSaid) => saidCard(said, 'I’m on nights Tue to Thu', '1.2').view as { title: string; tone: string; facts: Array<{ label: string; value: string }>; notes: string[] };
const fact = (said: WeeksSaid, label: string) => card(said).facts.find((f) => f.label === label)?.value;

describe('settingsLine: a proposal in one line', () => {
  it('names each run with its minutes, a day off as off, and what is read first', () => {
    expect(settingsLine(nights)).toBe('2026-12-15 to 2026-12-17: 15 min; 2026-12-18: off; first: Neurologic Disorders');
    expect(settingsLine({ days: [], first: { kind: 'topic', slug: 'stroke' } })).toBe('first: stroke');
    expect(settingsLine({ days: [], first: null })).toBe('nothing set');
  });
});

describe('saidCard: what Rx answered, as the admin’s card', () => {
  it('shows a change with its proposal, the days, the finish and the topics that move; nothing is applied', () => {
    const preview = {
      line: 'You finish on Mon 4 Jan, four days later.',
      changed: true,
      reason: null,
      days: { count: 3, label: 'Tue 15 to Thu 17 Dec' },
      effect: { finishBefore: '2026-12-31', finishAfter: '2027-01-04' },
      movesSummary: { count: 7 },
      alternative: null,
    } as unknown as WeeksPreview;
    const said: WeeksSaid = { kind: 'preview', settings: nights, occasion: 'nights', preview };
    const c = card(said);
    expect([c.title, c.tone]).toEqual(['Rx read a change', 'good']);
    expect(c.facts).toEqual([
      { label: 'Took', value: '1.2 s' },
      { label: 'Proposal', value: settingsLine(nights) },
      { label: 'Those days', value: '3: Tue 15 to Thu 17 Dec (nights)' },
      { label: 'To apply', value: 'yes' },
      { label: 'Path done', value: '2026-12-31 → 2027-01-04' },
      { label: 'Topics that move', value: '7' },
    ]);
    expect(c.notes).toEqual(['Rx says: You finish on Mon 4 Jan, four days later.', 'Nothing was applied: Rx only proposes.']);
    // Nothing to apply says why; a finish that does not move is said once.
    const same: WeeksSaid = { ...said, preview: { ...preview, changed: false, reason: 'same', effect: { finishBefore: '2026-12-31', finishAfter: '2026-12-31' }, movesSummary: null } as unknown as WeeksPreview };
    expect([fact(same, 'To apply'), fact(same, 'Path done'), fact(same, 'Topics that move')]).toEqual(['nothing (same)', '2026-12-31', '0']);
  });

  it('shows what Rx asks, with each chip’s settings, and the days she named when minutes are missing', () => {
    const days: WeeksSaid = { kind: 'ask', missing: 'days', line: 'Which nights?', choices: [{ label: 'Tue 15 to Thu 17 Dec', settings: nights, occasion: 'nights' }], days: [], minutes: 15, occasion: 'nights' };
    expect([card(days).title, fact(days, 'Missing'), fact(days, 'Chips')]).toEqual(['Rx asks one more thing', 'days', 'Tue 15 to Thu 17 Dec']);
    expect(card(days).notes).toEqual(['Rx says: Which nights?', `Tue 15 to Thu 17 Dec: ${settingsLine(nights)}`, 'Nothing was applied: Rx only proposes.']);
    const minutes: WeeksSaid = { kind: 'ask', missing: 'minutes', line: 'How long on those days?', choices: [], days: [{ from: '2026-12-15', to: '2026-12-17' }, { from: '2026-12-20', to: '2026-12-20' }], minutes: null, occasion: null };
    expect([fact(minutes, 'Chips'), fact(minutes, 'Days she named')]).toEqual(['none (the app opens question 2)', '2026-12-15 to 2026-12-17; 2026-12-20']);
    expect(fact({ ...days, choices: [] }, 'Chips')).toBe('none (the app opens question 1)');
  });

  it('shows a goal, a request it cannot hold, a busy minute, the day’s limit and no answer', () => {
    const goal: WeeksSaid = { kind: 'goal', field: 'exam', line: 'It goes through Your goal.', month: 6, year: 2027 };
    expect([fact(goal, 'Part of the goal'), fact(goal, 'Month and year'), fact({ ...goal, month: null, year: null }, 'Month and year')]).toEqual(['exam', '6/2027', '—']);
    const cannot: WeeksSaid = { kind: 'cannot', reason: 'oneSubject', line: 'I can’t make a plan of one subject yet.', offers: [{ label: 'Neurology first', settings: nights, occasion: null }] };
    expect([card(cannot).tone, fact(cannot, 'Why'), fact(cannot, 'Offers'), fact({ ...cannot, offers: [] }, 'Offers')]).toEqual(['neutral', 'oneSubject', 'Neurology first', '—']);
    const busy: WeeksSaid = { kind: 'busy', today: false, line: 'Rx is busy. Try again in a minute.', note: 'Your plan hasn’t changed.', retryAfterSeconds: 60 };
    expect([card(busy).tone, fact(busy, 'Limit'), fact({ ...busy, today: true }, 'Limit'), card(busy).notes[0]]).toEqual(['warn', 'too many in one minute', 'the day’s 20 requests are used', 'Rx says: Rx is busy. Try again in a minute. Your plan hasn’t changed.']);
    const none: WeeksSaid = { kind: 'unavailable', line: 'I couldn’t work that out this time.' };
    expect([card(none).title, card(none).tone, card(none).facts.length]).toEqual(['Rx did not answer', 'warn', 1]);
  });

  it('cuts a long request in the card’s subtitle and keeps the whole answer as data', () => {
    const said: WeeksSaid = { kind: 'unavailable', line: 'x' };
    const r = saidCard(said, 'a'.repeat(300), '0.4');
    expect([(r.view as { subtitle: string }).subtitle.length, r.data]).toEqual([120, { said, seconds: 0.4 }]);
  });
});
