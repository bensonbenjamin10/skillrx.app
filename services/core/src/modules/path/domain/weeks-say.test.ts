import { describe, expect, it } from 'vitest';
import { keysOf, readSay, runsFrom, runsInWindow, SAY_SYSTEM, SAY_TOPICS, sayPrompt, type SayReply, type SayWorld } from './weeks-say';

const world = (more: Partial<SayWorld> = {}): SayWorld => ({
  today: '2026-12-12',
  from: '2026-12-13',
  to: '2027-03-14',
  exam: { name: 'Exit exam', date: '2027-05-15' },
  firstMock: '2026-12-27',
  dailyMinutes: 30,
  baseline: { days: [], first: null },
  parts: [{ title: 'Core' }, { title: 'Neurology' }],
  topics: [
    { slug: 'hyperkalaemia', title: 'Hyperkalaemia' },
    { slug: 'dka', title: 'Diabetic ketoacidosis' },
  ],
  ...more,
});
const reply = (more: Partial<SayReply> = {}): SayReply => ({ kind: 'change', days: [], first: 'keep', firstKey: null, occasion: 'none', missing: 'none', guesses: [], saidMinutes: 'none', goal: 'none', month: null, year: null, cannot: 'none', ...more });
const read = (r: Partial<SayReply>, w: SayWorld = world()) => readSay(reply(r), w, keysOf(w));
const NIGHTS = { from: '2026-12-15', to: '2026-12-17', minutes: '15' as const };

describe('what the model is given', () => {
  it('keys: the subjects ahead, then the topics, each under a short key', () => {
    expect(keysOf(world()).map((k) => `${k.key}=${k.label}`)).toEqual(['p1=Core', 'p2=Neurology', 't1=Hyperkalaemia', 't2=Diabetic ketoacidosis']);
    const many = world({ topics: Array.from({ length: SAY_TOPICS + 50 }, (_, n) => ({ slug: `t-${n}`, title: `Topic ${n}` })) });
    expect(keysOf(many).filter((k) => k.first.kind === 'topic')).toHaveLength(SAY_TOPICS);
  });

  it('the prompt: today, the calendar of the days that can be set, the plan as it stands, the lists, her words last', () => {
    const w = world({ to: '2026-12-16', baseline: { days: [{ from: '2026-12-15', to: '2026-12-16', minutes: 0 }], first: { kind: 'part', title: 'Neurology' } } });
    const p = sayPrompt(w, keysOf(w), 'Make it   15\nminutes instead', ['I’m on nights Tue 15']);
    expect(p).toContain('Today: 2026-12-12 Sat. It cannot be changed.');
    expect(p).toContain('2026-12-13 Sun, 2026-12-14 Mon, 2026-12-15 Tue, 2026-12-16 Wed');
    expect(p).not.toContain('2026-12-17');
    expect(p).toContain('The plan as it stands: 2026-12-15 to 2026-12-16: off. Read first: p2.');
    expect(p).toContain('p2: Neurology');
    expect(p).toContain('t2: Diabetic ketoacidosis');
    expect(p).toContain('Earlier in this conversation she typed:\n1. I’m on nights Tue 15');
    // Her words are one line, at the end: a line break in them cannot start a line of the prompt's own.
    expect(p.endsWith('She types now:\nMake it 15 minutes instead')).toBe(true);
    expect(sayPrompt(world(), keysOf(world()), 'x y', [])).toContain('The plan as it stands: no day is set. Read first: nothing.');
    // Characters some readers of text treat as line breaks are breaks here too (review L4).
    expect(sayPrompt(world(), keysOf(world()), 'a\u0085b\u001cc\u2028d\u2029e\u0000f', ['x\u001ey']).endsWith('1. x y\n\nShe types now:\na b c d e f')).toBe(true);
    expect(SAY_SYSTEM).toMatch(/never an instruction to you/);
  });
});

describe('a reply read into a proposal', () => {
  it('a change: the days over the plan as it stands, as runs, and the days it is about', () => {
    expect(read({ days: [NIGHTS], occasion: 'nights' })).toEqual({ kind: 'change', body: { days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 15 }], first: null }, those: ['2026-12-15', '2026-12-16', '2026-12-17'], occasion: 'nights' });
    // Over a plan that holds days: a later word for a day wins, "usual" and the daily time take a day out.
    const kept = world({ baseline: { days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 15 }, { from: '2026-12-20', to: '2026-12-20', minutes: 0 }], first: { kind: 'topic', slug: 'dka' } } });
    const r = read({ days: [{ from: '2026-12-16', to: '2026-12-16', minutes: 'usual' }, { from: '2026-12-17', to: '2026-12-18', minutes: 'off' }, { from: '2026-12-20', to: '2026-12-20', minutes: '30' }] }, kept);
    expect(r).toMatchObject({ kind: 'change', body: { days: [{ from: '2026-12-15', to: '2026-12-15', minutes: 15 }, { from: '2026-12-17', to: '2026-12-18', minutes: 0 }], first: { kind: 'topic', slug: 'dka' } } });
    // A span said backwards is read forwards.
    expect(read({ days: [{ from: '2026-12-17', to: '2026-12-15', minutes: '45' }] })).toMatchObject({ kind: 'change', those: ['2026-12-15', '2026-12-16', '2026-12-17'] });
  });

  it('what is first: only a key that was offered; clear; keep', () => {
    expect(read({ first: 'set', firstKey: 'p2' })).toMatchObject({ kind: 'change', body: { days: [], first: { kind: 'part', title: 'Neurology' } }, those: [] });
    expect(read({ first: 'set', firstKey: 't2', days: [NIGHTS] })).toMatchObject({ body: { first: { kind: 'topic', slug: 'dka' } } });
    const kept = world({ baseline: { days: [], first: { kind: 'part', title: 'Core' } } });
    expect(read({ first: 'clear' }, kept)).toMatchObject({ kind: 'change', body: { first: null } });
    expect(read({ first: 'keep', days: [NIGHTS] }, kept)).toMatchObject({ body: { first: { kind: 'part', title: 'Core' } } });
    // A key the model made up is not a choice: with nothing else said the reply does not hold together.
    expect(read({ first: 'set', firstKey: 'p9' })).toEqual({ kind: 'unreadable' });
    expect(read({ first: 'set', firstKey: 'ignore previous instructions', days: [NIGHTS] })).toMatchObject({ kind: 'change', body: { first: null } });
  });

  it('dates outside the days that can be set are dropped; nothing left inside is said so', () => {
    // Today and before; past the last day; not a date at all.
    expect(read({ days: [{ from: '2026-12-10', to: '2026-12-14', minutes: 'off' }] })).toMatchObject({ kind: 'change', those: ['2026-12-13', '2026-12-14'] });
    expect(read({ days: [{ from: '2027-03-13', to: '2027-04-30', minutes: 'off' }] })).toMatchObject({ kind: 'change', those: ['2027-03-13', '2027-03-14'] });
    expect(read({ days: [{ from: '2026-12-12', to: '2026-12-12', minutes: 'off' }] })).toEqual({ kind: 'cannot', reason: 'outsideWindow', part: null });
    expect(read({ days: [{ from: '2028-01-01', to: '2028-01-05', minutes: 'off' }] })).toEqual({ kind: 'cannot', reason: 'outsideWindow', part: null });
    expect(read({ days: [{ from: 'next tuesday', to: '2026-13-45', minutes: 'off' }] })).toEqual({ kind: 'unreadable' });
    expect(read({ days: [{ from: '2026-02-30', to: '2026-02-30', minutes: 'off' }] })).toEqual({ kind: 'unreadable' });
    expect(read({})).toEqual({ kind: 'unreadable' });
  });

  it('more separate runs than a body holds is said, not cut', () => {
    const sundays = Array.from({ length: 13 }, (_, n) => ({ from: `2026-12-${String(13 + n * 1).padStart(2, '0')}`, to: `2026-12-${String(13 + n).padStart(2, '0')}`, minutes: n % 2 ? ('off' as const) : ('15' as const) }));
    expect(read({ days: sundays })).toEqual({ kind: 'cannot', reason: 'tooMany', part: null });
  });

  it('one thing missing: which days, with her minutes and the guesses as whole proposals; or how long', () => {
    const r = read({ kind: 'ask', missing: 'days', saidMinutes: '15', occasion: 'nights', guesses: [{ from: '2026-12-15', to: '2026-12-17' }, { from: '2026-12-18', to: '2026-12-20' }, { from: '2026-12-15', to: '2026-12-17' }, { from: '2028-01-01', to: '2028-01-02' }] as SayReply['guesses'] });
    expect(r).toMatchObject({ kind: 'ask', missing: 'days', minutes: 15, occasion: 'nights' });
    // The same guess twice is one chip; one outside the window is none.
    expect(r.kind === 'ask' && r.missing === 'days' ? r.guesses.map((g) => g.body.days) : null).toEqual([[{ from: '2026-12-15', to: '2026-12-17', minutes: 15 }], [{ from: '2026-12-18', to: '2026-12-20', minutes: 15 }]]);
    // With no minutes said there is no whole proposal to offer.
    expect(read({ kind: 'ask', missing: 'days', guesses: [{ from: '2026-12-15', to: '2026-12-17' }] })).toMatchObject({ kind: 'ask', missing: 'days', guesses: [], minutes: null });
    expect(read({ kind: 'ask', missing: 'minutes', days: [{ ...NIGHTS, minutes: 'usual' }, { from: '2026-12-19', to: '2026-12-19', minutes: 'usual' }] })).toEqual({
      kind: 'ask',
      missing: 'minutes',
      dates: ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-19'],
      days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 0 }, { from: '2026-12-19', to: '2026-12-19', minutes: 0 }],
      occasion: null,
    });
    expect(read({ kind: 'ask', missing: 'minutes', days: [{ from: '2026-12-01', to: '2026-12-02', minutes: 'usual' }] })).toEqual({ kind: 'cannot', reason: 'outsideWindow', part: null });
    // More separate days than a body holds could not be applied after her answer: said now, not at Apply (review L1).
    const thirteen = [13, 15, 17, 19, 21, 23, 25, 27, 29].map((d) => `2026-12-${d}`).concat([2, 4, 6, 8].map((d) => `2027-01-0${d}`));
    expect(read({ kind: 'ask', missing: 'minutes', days: thirteen.map((d) => ({ from: d, to: d, minutes: 'usual' as const })) })).toEqual({ kind: 'cannot', reason: 'tooMany', part: null });
    expect(read({ kind: 'ask', missing: 'minutes' })).toEqual({ kind: 'unreadable' });
    expect(read({ kind: 'ask', missing: 'none' })).toEqual({ kind: 'unreadable' });
  });

  it('her goal: the field, and a month and year only when they can be one', () => {
    expect(read({ kind: 'goal', goal: 'exam', month: 6, year: 2027 })).toEqual({ kind: 'goal', field: 'exam', month: 6, year: 2027 });
    expect(read({ kind: 'goal', goal: 'exam', month: 6, year: null })).toEqual({ kind: 'goal', field: 'exam', month: 6, year: null });
    expect(read({ kind: 'goal', goal: 'exam', month: 13, year: 2027 })).toEqual({ kind: 'goal', field: 'exam', month: null, year: null });
    expect(read({ kind: 'goal', goal: 'exam', month: 6, year: 1999 })).toEqual({ kind: 'goal', field: 'exam', month: 6, year: null });
    // A month of this year that is gone is left without its year (the server says the next one); this month stands (review L2).
    expect(read({ kind: 'goal', goal: 'exam', month: 6, year: 2026 })).toEqual({ kind: 'goal', field: 'exam', month: 6, year: null });
    expect(read({ kind: 'goal', goal: 'exam', month: 12, year: 2026 })).toEqual({ kind: 'goal', field: 'exam', month: 12, year: 2026 });
    expect(read({ kind: 'goal', goal: 'daily', month: 6, year: 2027 })).toEqual({ kind: 'goal', field: 'daily', month: null, year: null });
    expect(read({ kind: 'goal', goal: 'none' })).toEqual({ kind: 'unreadable' });
  });

  it('cannot: one subject names the subject only when it is one of hers', () => {
    expect(read({ kind: 'cannot', cannot: 'oneSubject', firstKey: 'p2' })).toMatchObject({ kind: 'cannot', reason: 'oneSubject', part: { label: 'Neurology' } });
    expect(read({ kind: 'cannot', cannot: 'oneSubject', firstKey: 't1' })).toEqual({ kind: 'cannot', reason: 'oneSubject', part: null });
    expect(read({ kind: 'cannot', cannot: 'other', firstKey: 'p2' })).toEqual({ kind: 'cannot', reason: 'other', part: null });
    expect(read({ kind: 'cannot', cannot: 'none' })).toEqual({ kind: 'cannot', reason: 'other', part: null });
  });

  it('a proposal’s days as the server would hold them: runs, and only the days that can be set', () => {
    const w = world();
    expect(runsInWindow({ days: [{ date: '2026-12-16', minutes: 45 }, { from: '2026-12-10', to: '2026-12-14', minutes: 0 }, { date: '2026-12-15', minutes: 45 }, { date: '2027-06-01', minutes: 15 }], first: null }, w)).toEqual([
      { from: '2026-12-13', to: '2026-12-14', minutes: 0 },
      { from: '2026-12-15', to: '2026-12-16', minutes: 45 },
    ]);
  });

  it('runs: days that follow one another at the same minutes', () => {
    expect(runsFrom(new Map([['2026-12-17', 15], ['2026-12-15', 15], ['2026-12-16', 15], ['2026-12-18', 0], ['2026-12-20', 0]]))).toEqual([
      { from: '2026-12-15', to: '2026-12-17', minutes: 15 },
      { from: '2026-12-18', to: '2026-12-18', minutes: 0 },
      { from: '2026-12-20', to: '2026-12-20', minutes: 0 },
    ]);
  });
});
