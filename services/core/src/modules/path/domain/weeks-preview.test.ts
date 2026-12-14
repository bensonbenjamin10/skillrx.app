import { addDays, WEEKS_AFTER_WEEKS, WEEKS_MOVES_LISTED, WeeksPreview, type WeeksSettingsBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { plan, type Finished, type MapTopic } from './planner';
import { firstMockFrom } from './preview';
import { choicesOf, decideWrite, minutesByDate, NO_WEEKS, type PathTopic, type StoredWeeks, type WeeksContext } from './weeks';
import { previewOf, type PreviewAsk, type PreviewOutcome, type PreviewWorld } from './weeks-preview';

/**
 * The approved boards' doctor (design/generators/fixture.py and plan.py): 48 topics at 30 min a day from Tue 1 Dec,
 * two read every day, so on Sat 12 Dec 22 are read, Hyperkalaemia and Cirrhosis are today's, and the rest ends on
 * Thu 24 Dec, three days before the first mock on Sun 27 Dec. Nights on Tue 15 to Thu 17 Dec at 15 min move 19 topics
 * and the finish to Sat 26 Dec.
 */
const MINUTES = [12, 13, 14, 14, 14, 13, 14, 14, 13, 12, 14, 14, 13, 12, 12, 12, 14, 12, 13, 13, 14, 13, 12, 14, 13, 12, 14, 14, 13, 12, 13, 12, 13, 13, 13, 14, 13, 12, 14, 12, 13, 12, 12, 12, 13, 12, 12, 12];
const TITLES: Record<number, string> = { 22: 'Hyperkalaemia', 23: 'Cirrhosis', 28: 'Thyroid storm and hypothyroidism', 29: 'Adrenal crisis', 30: 'Anaemia: the approach', 31: 'Thrombocytopenia', 47: 'Anaphylaxis' };
const PARTS: Array<[string, number]> = [['Core', 24], ['GI', 3], ['Endocrine', 3], ['Haematology', 4], ['Rheumatology', 4], ['Neurology', 6], ['Toxicology', 3], ['Emergencies', 1]];
const partOf = (n: number): string => {
  let upTo = 0;
  for (const [title, count] of PARTS) if (n < (upTo += count)) return title;
  return 'Emergencies';
};
const START = '2026-12-01';
const TODAY = '2026-12-12';
const EXAM = { name: 'Exit exam', date: '2027-05-15' };

interface Doctor {
  minutes?: readonly number[];
  read?: number;
  dailyMinutes?: number;
  limit?: number | null;
  freeMinutesPerDay?: number;
  kept?: StoredWeeks;
  exam?: string;
}

function world(d: Doctor = {}): PreviewWorld {
  const minutes = d.minutes ?? MINUTES;
  const read = d.read ?? 22;
  const dailyMinutes = d.dailyMinutes ?? 30;
  const map: MapTopic[] = minutes.map((m, n) => ({ slug: `t${n}`, title: TITLES[n] ?? `Topic ${n}`, chapter: { number: n + 1, title: partOf(n) }, order: 0, highYield: true, segments: [{ segment: 'resident', minutes: m }], sections: [], checks: 0 }));
  // Two a day from the plan's first day, no reading time kept (so no pace is read from them).
  const finished: Finished[] = Array.from({ length: read }, (_, n) => ({ slug: `t${n}`, date: addDays(START, Math.floor(n / 2)), readingSeconds: null }));
  const topics: PathTopic[] = map.map((t, n) => ({ slug: t.slug, title: t.title, part: partOf(n), unread: n >= read }));
  const context: WeeksContext & { freeMinutesPerDay: number } = { today: TODAY, start: START, exam: d.exam ?? EXAM.date, dailyMinutes, limit: d.limit ?? null, freeMinutesPerDay: d.freeMinutesPerDay ?? 15 };
  const lay = (s: StoredWeeks) => plan({ topics: map, tasterSlug: null, segment: 'resident', dailyMinutes, start: START, today: TODAY, finished, set: minutesByDate(s, context).set, firsts: choicesOf(s.firsts, topics) });
  const kept = d.kept ?? NO_WEEKS;
  const mock = firstMockFrom(START, context.exam);
  return { kept, context, topics, before: lay(kept), lay, firstMock: mock > TODAY && mock < context.exam ? mock : null, exam: { ...EXAM, date: context.exam } };
}

const NIGHTS: WeeksSettingsBody = { days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 15 }], first: null };
const ask = (settings: WeeksSettingsBody, more: Partial<PreviewAsk> = {}): PreviewAsk => ({ settings, step: 'final', days: null, occasion: null, ...more });
const seen = (o: PreviewOutcome): WeeksPreview => {
  if (!o.ok) throw new Error(`refused: ${o.code}`);
  // What goes out must read as the contract.
  return WeeksPreview.parse(o.preview);
};
const see = (settings: WeeksSettingsBody, more: Partial<PreviewAsk> = {}, d: Doctor = {}): WeeksPreview => seen(previewOf(ask(settings, more), world(d)));

describe('the preview of a change, on the boards’ own example', () => {
  it('says what the board says: one topic a night, the rest a day or two, still before the first mock', () => {
    const p = see(NIGHTS, { occasion: 'nights' });
    expect(p.line).toBe('On those 3 nights you read one topic each. The rest move a day or two, and you still finish before your first mock.');
    expect(p).toMatchObject({ changed: true, reason: null, version: 0, skipped: [], settings: { days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 15 }], first: null }, needsSubscription: null, alternative: null, variants: null });
    expect(p.days).toEqual({ count: 3, label: 'Tue 15, Wed 16 and Thu 17 Dec' });
    expect(p.effect).toEqual({
      finishBefore: '2026-12-24',
      finishAfter: '2026-12-26',
      firstMock: '2026-12-27',
      fits: 'beforeMock',
      tiles: [
        { label: 'Path done', was: 'Thu 24 Dec', value: 'Sat 26 Dec', note: null },
        { label: 'First mock', was: null, value: 'Sun 27 Dec', note: 'Unchanged' },
      ],
    });
  });

  it('lists what moves as the board does, and folds the rest', () => {
    const p = see(NIGHTS);
    expect(p.moves.slice(0, 3)).toEqual([
      { slug: 't29', title: 'Adrenal crisis', from: '2026-12-15', to: '2026-12-16', was: 'Tue 15 Dec', now: 'Wed 16 Dec' },
      { slug: 't30', title: 'Anaemia: the approach', from: '2026-12-16', to: '2026-12-17', was: 'Wed 16 Dec', now: 'Thu 17 Dec' },
      { slug: 't31', title: 'Thrombocytopenia', from: '2026-12-16', to: '2026-12-18', was: 'Wed 16 Dec', now: 'Fri 18 Dec' },
    ]);
    expect(p.moves).toHaveLength(19);
    expect(p.movesSummary).toEqual({ count: 19, minShiftDays: 1, maxShiftDays: 2, line: '19 topics move a day or two', rest: '16 later topics move a day or two', more: null });
    // Today's topics stay as they are: nothing laid on today is among the moves.
    expect(p.moves.every((m) => m.from > TODAY && m.to > TODAY)).toBe(true);
  });

  it('shows the weeks as they would be: 11 topics in the week of the nights, 9 in the next', () => {
    expect(see(NIGHTS).afterWeeks).toEqual([
      { week: 3, from: '2026-12-15', to: '2026-12-21', total: 11, set: '15 min on Tue 15 to Thu 17 Dec' },
      { week: 4, from: '2026-12-22', to: '2026-12-28', total: 9, set: null },
    ]);
  });

  it('a week whose topics stay but whose days change is shown too', () => {
    // Off on Tue 22 Dec: the last six topics each move a day, all inside week 4.
    const p = see({ days: [{ date: '2026-12-22', minutes: 0 }], first: null });
    expect(p.afterWeeks).toEqual([{ week: 4, from: '2026-12-22', to: '2026-12-28', total: 6, set: 'off on Tue 22 Dec' }]);
    expect([p.movesSummary!.line, p.movesSummary!.rest, p.effect.finishAfter]).toEqual(['6 topics move a day', '3 later topics move a day', '2026-12-25']);
  });

  it('only the doctor’s own word "nights" makes them nights', () => {
    const days = [{ from: '2026-12-15', to: '2026-12-17' }];
    expect(see(NIGHTS, { days, occasion: 'nights' }).line).toMatch(/^On those 3 nights you read one topic each\./);
    expect(see(NIGHTS, { days, occasion: 'posting' }).line).toMatch(/^On those 3 days you read one topic each\./);
  });

  it('is what Apply would keep: the same decision as a write, laid by the same planner', () => {
    const w = world();
    const p = seen(previewOf(ask(NIGHTS), w));
    const written = decideWrite(w.kept, { settings: p.settings, version: p.version }, w.context, w.topics);
    if (!written.ok || !written.write) throw new Error('the write was refused');
    const applied = w.lay(written.write);
    expect(addDays(START, applied.finishDay!)).toBe(p.effect.finishAfter);
    for (const m of p.moves) expect(addDays(START, applied.queue.find((t) => t.slug === m.slug)!.day)).toBe(m.to);
  });
});

describe('the guided questions', () => {
  const picked = [{ date: '2026-12-15' }, { date: '2026-12-16' }, { date: '2026-12-17' }];

  it('question 1 names the days picked; with none it says nothing', () => {
    expect(see({ days: [], first: null }, { step: 'days', days: picked })).toMatchObject({ line: 'Tue 15, Wed 16 and Thu 17 Dec. Next, how long on those days.', changed: false, days: { count: 3, label: 'Tue 15, Wed 16 and Thu 17 Dec' } });
    expect(see({ days: [], first: null }, { step: 'days', days: [{ date: '2026-12-18' }] }).line).toBe('Fri 18 Dec. Next, how long on that day.');
    expect(see({ days: [], first: null }, { step: 'days', days: [] })).toMatchObject({ line: null, days: null });
  });

  it('question 2 answers every choice at once, each with the settings to carry on with', () => {
    const p = see({ days: [], first: null }, { step: 'minutes', days: picked });
    expect(p.variants!.map((v) => [v.minutes, v.allowed, v.changed, v.line])).toEqual([
      [0, true, true, 'No reading on those 3 days. You’d finish all 48 by Sun 27 Dec, the day of your first mock.'],
      [15, true, true, 'One topic on each of those 3 days. You’d finish all 48 by Sat 26 Dec, the day before your first mock.'],
      [30, true, false, '30 min is your usual day. Your plan stays as it is.'],
      [45, true, true, '3 topics on each of those 3 days. You’d finish all 48 by Wed 23 Dec, 4 days before your first mock.'],
      [60, true, true, '4 topics on each of those 3 days. You’d finish all 48 by Mon 21 Dec, 6 days before your first mock.'],
    ]);
    expect(p.variants![1]!.settings).toEqual({ days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 15 }], first: null });
    expect(p.variants![1]!.effect).toMatchObject({ finishBefore: '2026-12-24', finishAfter: '2026-12-26', fits: 'beforeMock' });
    expect(p.variants![2]!.settings).toEqual({ days: [], first: null });
    // Nothing is chosen yet: the proposal itself is the plan as it stands.
    expect(p).toMatchObject({ changed: false, reason: 'same' });
  });

  it('question 2 says of a choice that is already so, that it is', () => {
    const kept: StoredWeeks = { ...NO_WEEKS, days: [15, 16, 17].map((d) => ({ date: `2026-12-${d}`, minutes: 15 })), version: 1 };
    const p = see(NIGHTS, { step: 'minutes', days: picked }, { kept });
    expect(p.line).toBe('Those 3 days are at 15 min already. Your plan stays as it is.');
    expect(p.variants![1]).toMatchObject({ changed: false, line: 'Those 3 days are at 15 min already. Your plan stays as it is.' });
    // Back to ordinary days: the topics move back up.
    expect(p.variants![2]).toMatchObject({ changed: true, line: '2 topics on each of those 3 days. You’d finish all 48 by Thu 24 Dec, 3 days before your first mock.' });
  });

  it('a doctor on free reading is told which choices need a subscription, and is never refused', () => {
    const p = see({ days: [], first: null }, { step: 'minutes', days: [{ from: '2026-12-19', to: '2026-12-20' }] }, { dailyMinutes: 15, limit: 15, minutes: MINUTES.map(() => 12) });
    expect(p.variants!.map((v) => [v.minutes, v.allowed])).toEqual([[0, true], [15, true], [30, false], [45, false], [60, false]]);
    expect(p.variants![2]).toMatchObject({ changed: false, effect: null, line: 'Free reading is 15 min a day, so 30 min on those 2 days needs a subscription. Your plan stays at 15 min a day.' });
    const asked = see({ days: [{ from: '2026-12-19', to: '2026-12-20', minutes: 30 }], first: null }, {}, { dailyMinutes: 15, limit: 15, minutes: MINUTES.map(() => 12) });
    expect(asked).toMatchObject({ changed: false, reason: 'needsSubscription', needsSubscription: { minutes: 30 }, settings: { days: [], first: null }, moves: [], alternative: null });
    expect(asked.line).toBe('Free reading is 15 min a day, so 30 min on those 2 days needs a subscription. Your plan stays at 15 min a day.');
    // A day kept longer from a subscription that ended may stay in the proposal: only the new one is over.
    const lapsed: StoredWeeks = { ...NO_WEEKS, days: [{ date: '2026-12-20', minutes: 60 }], version: 2 };
    const more = see({ days: [{ date: '2026-12-20', minutes: 60 }, { date: '2026-12-22', minutes: 45 }], first: null }, {}, { limit: 30, kept: lapsed });
    expect(more).toMatchObject({ reason: 'needsSubscription', needsSubscription: { minutes: 45 }, days: { count: 1, label: 'Tue 22 Dec' } });
    expect(see({ days: [{ date: '2026-12-20', minutes: 60 }, { date: '2026-12-22', minutes: 15 }], first: null }, {}, { limit: 30, kept: lapsed })).toMatchObject({ changed: true, needsSubscription: null });
    // The cut day itself, at question 2: Rx says what it is set to and what it is laid at for now.
    const cut = see({ days: [{ date: '2026-12-20', minutes: 60 }], first: null }, { step: 'minutes', days: [{ date: '2026-12-20' }] }, { limit: 30, kept: lapsed });
    expect(cut.line).toBe('That day is at 60 min already, 30 min for now. Your plan stays as it is.');
    expect(cut.variants!.map((v) => [v.minutes, v.allowed, v.changed])).toEqual([[0, true, true], [15, true, true], [30, true, true], [45, true, true], [60, true, false]]);
    // What an Undo may put back is not over the limit: only the new day is named.
    const undo: StoredWeeks = { ...NO_WEEKS, previous: { days: [{ from: '2026-12-16', to: '2026-12-16', minutes: 60 }], first: null }, version: 3 };
    const again = see({ days: [{ date: '2026-12-16', minutes: 60 }, { date: '2026-12-17', minutes: 45 }], first: null }, {}, { limit: 30, kept: undo });
    expect(again).toMatchObject({ reason: 'needsSubscription', needsSubscription: { minutes: 45 }, days: { count: 1, label: 'Thu 17 Dec' }, line: '45 min on that day needs a subscription. Your plan stays at 30 min a day.' });
    // With a day already set, "stays at 30 min a day" would not be true.
    expect(more.line).toBe('45 min on that day needs a subscription. Your plan stays as it is.');
    // What a write would refuse even after subscribing is refused here first.
    expect(previewOf(ask({ days: [{ date: '2026-12-17', minutes: 45 }], first: { kind: 'topic', slug: 't3' } }), world({ limit: 30 }))).toMatchObject({ ok: false, code: 'WEEKS_STALE' });
    expect(previewOf(ask({ days: [{ date: '2026-12-17', minutes: 45 }, { date: '2027-05-01', minutes: 0 }], first: null }), world({ limit: 30 }))).toMatchObject({ ok: false, code: 'VALIDATION_FAILED' });
    // Free reading shorter than the daily time: the limit is the daily time, and the lead about free reading is left out.
    const longer = see({ days: [{ date: '2026-12-19', minutes: 45 }], first: null }, {}, { limit: 30, freeMinutesPerDay: 15 });
    expect(longer.line).toBe('45 min on that day needs a subscription. Your plan stays at 30 min a day.');
  });

  it('question 3: no change to the order keeps the short days; a part chosen is read first from tomorrow', () => {
    expect(see(NIGHTS, { step: 'first', days: picked }).line).toBe('No change to the order. Your 3 short days stay as they are.');
    const first = see({ ...NIGHTS, first: { kind: 'part', title: 'Neurology' } }, { step: 'first', days: picked });
    expect(first.line).toBe('You’d read Neurology first, from Sun 13 Dec. Your 3 short days stay as they are.');
    expect(see({ days: [{ date: '2026-12-18', minutes: 0 }], first: null }, { step: 'first' }).line).toBe('No change to the order. Your day off stays as it is.');
    expect(see({ days: [], first: null }, { step: 'first' }).line).toBe('No change to the order.');
    expect(see({ days: [], first: { kind: 'part', title: 'Neurology' } }, { step: 'first' }).line).toBe('You’d read Neurology first, from Sun 13 Dec.');
    // Free reading is said at this question too.
    const free = { dailyMinutes: 15, limit: 15, minutes: MINUTES.map(() => 12) };
    expect(see({ days: [{ date: '2026-12-19', minutes: 30 }], first: null }, { step: 'first' }, free).line).toBe('Free reading is 15 min a day, so 30 min on that day needs a subscription. Your plan stays at 15 min a day.');
  });
});

describe('what is first, in the preview', () => {
  it('a part read first moves its topics up and the others down, and the finish stays', () => {
    const p = see({ days: [], first: { kind: 'part', title: 'Neurology' } });
    expect(p.line).toBe('You read Neurology first, from Sun 13 Dec. 20 topics change days, and you still finish before your first mock.');
    expect(p.effect.tiles[0]).toEqual({ label: 'Path done', was: null, value: 'Thu 24 Dec', note: 'Unchanged' });
    expect(p.days).toBeNull();
    // Neurology's first topic is tomorrow's now.
    expect(p.moves[0]).toMatchObject({ slug: 't38', to: '2026-12-13' });
  });
  it('a topic that is next anyway can still be asked first: it is a change to apply, though nothing moves', () => {
    const p = see({ days: [], first: { kind: 'topic', slug: 't24' } });
    expect(p).toMatchObject({ changed: true, reason: null, moves: [], movesSummary: null, settings: { first: { kind: 'topic', slug: 't24' } } });
    expect(p.line).toBe('You read Topic 24 first, from Sun 13 Dec. No topic moves, and you still finish before your first mock.');
  });
  it('clearing a first far ahead lists only the moves of the next four weeks, and counts the rest truly', () => {
    const far: StoredWeeks = { ...NO_WEEKS, firsts: [{ from: '2026-12-13', first: { kind: 'topic', slug: 't150' } }], version: 1 };
    const p = see({ days: [], first: null }, {}, { minutes: Array.from({ length: 200 }, () => 13), read: 22, kept: far });
    // Topic 150 goes back to its own place in February: it is counted, not listed.
    expect(p.moves.every((m) => m.to <= '2027-01-09')).toBe(true);
    expect([p.moves.length, p.moves.at(-1)!.to, p.movesSummary!.count, p.movesSummary!.more]).toEqual([28, '2027-01-09', 64, '36 more after Sat 9 Jan']);
  });

  it('clearing it says so; a topic already read is refused as a write would refuse it', () => {
    const kept: StoredWeeks = { ...NO_WEEKS, firsts: [{ from: '2026-12-10', first: { kind: 'part', title: 'Neurology' } }], version: 1 };
    expect(see({ days: [], first: null }, { step: 'first' }, { kept }).line).toBe('Nothing is read first any more. Your path goes back to its own order.');
    expect(see({ days: [], first: null }, {}, { kept }).line).toMatch(/^Nothing is read first any more\. 2\d topics change days, and you still finish before your first mock\.$/);
    expect(previewOf(ask({ days: [], first: { kind: 'topic', slug: 't3' } }), world())).toEqual({ ok: false, code: 'WEEKS_STALE', message: 'You have already read that topic.' });
  });
});

describe('when nothing would change, or it cannot fit', () => {
  it('days off after the path ends are already free, and Apply keeps them (D-75)', () => {
    const body = { days: [{ from: '2026-12-28', to: '2026-12-31', minutes: 0 as const }], first: null };
    const p = see(body);
    expect(p).toMatchObject({ changed: true, reason: null, moves: [], movesSummary: null, alternative: null, settings: { days: [{ from: '2026-12-28', to: '2026-12-31', minutes: 0 }] } });
    expect(p.line).toBe('You finish all 48 by Thu 24 Dec, so Mon 28 to Thu 31 Dec are already free. Apply keeps them off if your path runs longer.');
    expect(p.effect).toMatchObject({ finishBefore: '2026-12-24', finishAfter: '2026-12-24' });
    expect(p.effect.tiles[0]).toEqual({ label: 'Path done', was: null, value: 'Thu 24 Dec', note: 'Unchanged' });
    // The last week that holds topics has one of them (weeks run from the day the plan began): its count stays, its set days differ.
    expect(p.afterWeeks.map((w) => [w.from, w.total])).toEqual([['2026-12-22', 6]]);
    expect(p.afterWeeks[0]!.set).toMatch(/off/);
    // One day: "is", "it". Before the preview there is no Apply to speak of.
    expect(see({ days: [{ date: '2026-12-28', minutes: 0 }], first: null }).line).toBe('You finish all 48 by Thu 24 Dec, so Mon 28 Dec is already free. Apply keeps it off if your path runs longer.');
    const q2 = see(body, { step: 'minutes', days: [{ from: '2026-12-28', to: '2026-12-31' }] });
    expect(q2.variants![0]).toMatchObject({ minutes: 0, allowed: true, changed: true, line: 'You finish all 48 by Thu 24 Dec, so Mon 28 to Thu 31 Dec are already free.' });
    expect(see(body, { step: 'first' }).line).toBe('No change to the order. Your 4 days off stay as they are.');
  });

  it('the day the path ends on is not free: a day off there moves its topics', () => {
    const last = see({ days: [{ date: '2026-12-24', minutes: 0 }], first: null });
    expect(last).toMatchObject({ changed: true, reason: null, effect: { finishBefore: '2026-12-24', finishAfter: '2026-12-25' } });
    expect(last.line).not.toMatch(/already free/);
    expect(see({ days: [{ date: '2026-12-25', minutes: 0 }], first: null }).line).toMatch(/so Fri 25 Dec is already free\. Apply keeps it off/);
  });

  it('only days off are "already free" there: a longer day, or one cleared, has the ordinary sentence', () => {
    const long = see({ days: [{ date: '2026-12-28', minutes: 60 }], first: null });
    expect(long).toMatchObject({ changed: true, reason: null, moves: [], settings: { days: [{ from: '2026-12-28', to: '2026-12-28', minutes: 60 }] } });
    expect(long.line).toBe('No new topic starts on that day. No topic moves, and you still finish before your first mock.');
    const keptOff: StoredWeeks = { ...NO_WEEKS, days: [{ date: '2026-12-28', minutes: 0 }], version: 1 };
    const cleared = see({ days: [], first: null }, {}, { kept: keptOff });
    expect(cleared).toMatchObject({ changed: true, reason: null, moves: [], settings: { days: [] } });
    expect(cleared.line).not.toMatch(/already free/);
    // One more day off next to a kept one: only the new day is named, and both are kept.
    const more = see({ days: [{ from: '2026-12-28', to: '2026-12-29', minutes: 0 }], first: null }, {}, { kept: keptOff });
    expect(more).toMatchObject({ changed: true, reason: null, settings: { days: [{ from: '2026-12-28', to: '2026-12-29', minutes: 0 }] } });
    expect(more.line).toBe('You finish all 48 by Thu 24 Dec, so Tue 29 Dec is already free. Apply keeps it off if your path runs longer.');
    // Asked again once kept: there is nothing to apply.
    expect(see({ days: [{ date: '2026-12-28', minutes: 0 }], first: null }, {}, { kept: keptOff })).toMatchObject({ changed: false, reason: 'same' });
    // A day off after the end with a day off before it moves topics: the ordinary preview.
    expect(see({ days: [{ date: '2026-12-15', minutes: 0 }, { date: '2026-12-28', minutes: 0 }], first: null }).line).not.toMatch(/already free/);
  });

  it('a path with no topics yet says so', () => {
    const none = see({ days: [{ date: '2026-12-15', minutes: 15 }], first: null }, { step: 'minutes', days: [{ date: '2026-12-15' }] }, { minutes: [], read: 0 });
    expect(none.variants![1]!.line).toBe('Your path has no topics yet, so there is nothing to move.');
    expect(none.effect).toMatchObject({ finishBefore: null, finishAfter: null, fits: null });
    // At the preview the change is still hers to keep: a day off, or any other.
    const empty = { minutes: [], read: 0 };
    expect(see({ days: [{ date: '2026-12-15', minutes: 0 }], first: null }, {}, empty)).toMatchObject({ changed: true, reason: null, line: 'Your path has no topics yet, so there is nothing to move. Apply keeps that day off.' });
    expect(see({ days: [{ date: '2026-12-15', minutes: 15 }], first: null }, {}, empty)).toMatchObject({ changed: true, line: 'Your path has no topics yet, so there is nothing to move. Apply keeps the change.' });
  });

  it('with everything read, days off are kept by Apply too', () => {
    const done = see({ days: [{ from: '2026-12-15', to: '2026-12-16', minutes: 0 }], first: null }, {}, { read: 48 });
    expect(done).toMatchObject({ changed: true, reason: null, moves: [], line: 'You have read all 48, so nothing is left to move. Apply keeps those days off.' });
    expect(see({ days: [{ date: '2026-12-15', minutes: 60 }], first: null }, {}, { read: 48 }).line).toBe('You have read all 48, so nothing is left to move. Apply keeps the change.');
  });

  it('the settings as they are already', () => {
    const kept: StoredWeeks = { ...NO_WEEKS, days: [15, 16, 17].map((d) => ({ date: `2026-12-${d}`, minutes: 15 })), version: 4 };
    expect(see(NIGHTS, {}, { kept })).toMatchObject({ changed: false, reason: 'same', version: 4, line: 'Your weeks are like that already. Your plan stays as it is.' });
    // A day gone by in the body is named even so.
    expect(see({ ...NIGHTS, days: [{ date: '2026-12-11', minutes: 0 }, ...NIGHTS.days] }, {}, { kept })).toMatchObject({ reason: 'same', skipped: ['2026-12-11'] });
  });

  it('no reading from 15 to 31 Dec ends after the first mock: the board’s choice, with 15 min instead', () => {
    const off: WeeksSettingsBody = { days: [{ from: '2026-12-15', to: '2026-12-31', minutes: 0 }], first: null };
    const p = see(off);
    expect(p.effect).toMatchObject({ finishAfter: '2027-01-10', fits: 'afterMock' });
    expect(p.alternative).toMatchObject({
      settings: { days: [{ from: '2026-12-15', to: '2026-12-31', minutes: 15 }], first: null },
      effect: { finishAfter: '2027-01-02', fits: 'afterMock' },
      lead: 'Then you’d finish on Sun 10 Jan, 2 weeks after your first mock on Sun 27 Dec.',
      line: 'With 15 min on those days you’d finish on Sat 2 Jan, still after your first mock. Which should I show you?',
    });
    expect(p.line).toBe('You don’t read on those 17 days. The rest move 17 days later, and you finish after your first mock, on Sun 10 Jan.');
    expect(p.days).toEqual({ count: 17, label: 'Tue 15 to Thu 31 Dec' });
    // The guided questions ask one thing at a time: the choice is the preview's alone.
    expect(see(off, { step: 'minutes' }).alternative).toBeNull();
  });

  it('the other way is offered only when it is one: days off, a daily time above 15 min, and 15 min ending sooner', () => {
    // Short days that carry the finish past the mock are not days off.
    const short = see({ days: [{ from: '2026-12-13', to: '2026-12-26', minutes: 15 }], first: null });
    expect([short.effect.fits, short.alternative]).toEqual(['afterMock', null]);
    // At 15 min a day, 15 min on those days is no change at all.
    const slow = { dailyMinutes: 15, minutes: MINUTES.slice(0, 34) };
    const off = see({ days: [{ from: '2026-12-13', to: '2026-12-20', minutes: 0 }], first: null }, {}, slow);
    expect([off.effect.finishBefore, off.effect.fits, off.alternative]).toEqual(['2026-12-23', 'afterMock', null]);
    // Topics of a whole day each, one day off: at 15 min that day half a topic is still left over at the end, so it
    // ends no sooner and is not offered.
    const whole = { minutes: MINUTES.map(() => 30), exam: '2027-01-06' };
    const none = see({ days: [{ date: '2026-12-13', minutes: 0 }], first: null }, {}, whole);
    expect([none.effect.finishBefore, none.effect.finishAfter, none.effect.fits, none.alternative]).toEqual(['2027-01-06', '2027-01-07', 'afterExam', null]);
    // Three such days off: 15 min on each ends a day sooner, on the exam's day, and that is offered.
    const three = see({ days: [{ from: '2026-12-13', to: '2026-12-15', minutes: 0 }], first: null }, {}, { ...whole, exam: '2027-01-08' });
    expect([three.effect.finishAfter, three.alternative?.effect.finishAfter, three.alternative?.effect.fits]).toEqual(['2027-01-09', '2027-01-08', 'onExam']);
  });

  it('a path that already runs past its first mock is not asked to choose, and is read against the exam', () => {
    const long = { minutes: Array.from({ length: 120 }, () => 13), read: 22 };
    const p = see({ days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 0 }], first: null }, {}, long);
    expect(p.alternative).toBeNull();
    expect(p.effect.fits).toBe('afterMock');
    expect(p.line).toBe('You don’t read on those 3 days. The rest move 3 days later, and you still finish before your exit exam.');
  });

  it('a path that already ends after its exam is not asked to choose either', () => {
    const p = see({ days: [{ from: '2026-12-13', to: '2026-12-15', minutes: 0 }], first: null }, {}, { exam: '2026-12-20' });
    expect([p.effect.finishBefore, p.effect.fits, p.alternative]).toEqual(['2026-12-24', 'afterExam', null]);
  });

  it('the other way changes only the days off: a longer day in the same proposal stays', () => {
    const p = see({ days: [{ date: '2026-12-14', minutes: 45 }, { from: '2026-12-15', to: '2026-12-31', minutes: 0 }], first: null });
    expect(p.alternative!.settings.days).toEqual([{ from: '2026-12-14', to: '2026-12-14', minutes: 45 }, { from: '2026-12-15', to: '2026-12-31', minutes: 15 }]);
    expect(p.alternative!.line).toMatch(/^With 15 min on those days /);
  });

  it('the other way leaves a cleared day cleared, and is not offered when it is the plan she has', () => {
    const long: StoredWeeks = { ...NO_WEEKS, days: [{ date: '2026-12-14', minutes: 60 }], version: 1 };
    const p = see({ days: [{ from: '2026-12-15', to: '2026-12-31', minutes: 0 }], first: null }, {}, { kept: long });
    expect(p.alternative!.settings.days).toEqual([{ from: '2026-12-15', to: '2026-12-31', minutes: 15 }]);
    // Ten short days kept, now asked off: 15 min on those days is what she has already.
    const short: StoredWeeks = { ...NO_WEEKS, days: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((d) => ({ date: `2026-12-${d}`, minutes: 15 })), version: 1 };
    const off = see({ days: [{ from: '2026-12-13', to: '2026-12-22', minutes: 0 }], first: null }, {}, { kept: short, exam: '2026-12-30' });
    expect([off.effect.finishBefore, off.effect.finishAfter, off.effect.fits, off.alternative]).toEqual(['2026-12-29', '2027-01-03', 'afterExam', null]);
  });

  it('days off that carry the finish past the exam offer 15 min too, against the exam', () => {
    const p = see({ days: [{ from: '2026-12-13', to: '2026-12-22', minutes: 0 }], first: null }, {}, { exam: '2026-12-30' });
    expect(p.effect).toMatchObject({ firstMock: '2026-12-27', finishBefore: '2026-12-24', finishAfter: '2027-01-03', fits: 'afterExam' });
    expect(p.alternative!.lead).toBe('Then you’d finish on Sun 3 Jan, 4 days after your exit exam on Wed 30 Dec.');
    expect(p.alternative!.line).toMatch(/^With 15 min on those days you’d finish on \w{3} \d+ \w{3}, .+ your exit exam\. Which should I show you\?$/);
  });
});

describe('what the preview refuses, and how much it holds', () => {
  it('refuses what a write refuses: a day after the last that can be set, a day said twice', () => {
    expect(previewOf(ask({ days: [{ date: '2027-05-01', minutes: 0 }], first: null }), world())).toMatchObject({ ok: false, code: 'VALIDATION_FAILED' });
    expect(previewOf(ask({ days: [{ date: '2026-12-15', minutes: 0 }, { from: '2026-12-14', to: '2026-12-16', minutes: 15 }], first: null }), world())).toMatchObject({ ok: false, code: 'VALIDATION_FAILED' });
    expect(previewOf(ask({ days: [], first: null }, { days: [{ date: '2026-12-15' }, { from: '2026-12-14', to: '2026-12-16' }] }), world())).toEqual({ ok: false, code: 'VALIDATION_FAILED', message: 'days: 2026-12-15 is said twice' });
  });

  it('days asked about past the last day that can be set are not among "those days"', () => {
    const p = see({ days: [], first: null }, { step: 'days', days: [{ from: '2026-12-29', to: '2027-01-02' }] }, { exam: '2026-12-30' });
    expect(p.days).toEqual({ count: 2, label: 'Tue 29 and Wed 30 Dec' });
  });

  it('a day on or before today in the body is left alone and named, as a write names it', () => {
    const p = see({ days: [{ from: '2026-12-11', to: '2026-12-13', minutes: 0 }], first: null });
    expect(p.skipped).toEqual(['2026-12-11', '2026-12-12']);
    expect(p.settings.days).toEqual([{ from: '2026-12-13', to: '2026-12-13', minutes: 0 }]);
    expect(p.days).toEqual({ count: 1, label: 'Sun 13 Dec' });
  });

  it('stays small for a whole book: 500 topics, every later one moved', () => {
    const book = { minutes: Array.from({ length: 500 }, (_, n) => 12 + (n % 3)), read: 22, dailyMinutes: 15 };
    const began = Date.now();
    const p = see({ days: [{ from: '2026-12-13', to: '2026-12-15', minutes: 0 }], first: null }, { step: 'minutes' }, book);
    expect(Date.now() - began).toBeLessThan(2000);
    expect(p.movesSummary!.count).toBe(477);
    // One topic a day: the moves of the next four weeks are listed, and the rest are counted.
    expect(p.moves).toHaveLength(25);
    expect([p.moves.at(-1)!.to, p.movesSummary!.more]).toEqual(['2027-01-09', '452 more after Sat 9 Jan']);
    // Two a day: no more than the cap, whatever the four weeks hold.
    const two = see({ days: [{ from: '2026-12-13', to: '2026-12-15', minutes: 0 }], first: null }, {}, { ...book, dailyMinutes: 30 });
    expect([two.moves.length, two.movesSummary!.count, two.movesSummary!.more]).toEqual([WEEKS_MOVES_LISTED, 476, '436 more after Mon 4 Jan']);
    // Three a day: the cap stops within Tue 29 Dec, so the rest are "from" that day, not after it.
    const three = see({ days: [{ from: '2026-12-13', to: '2026-12-15', minutes: 0 }], first: null }, {}, { ...book, dailyMinutes: 45 });
    expect([three.moves.at(-1)!.to, three.movesSummary!.more]).toEqual(['2026-12-29', '435 more from Tue 29 Dec']);
    // A day off every Sunday for ten weeks changes ten weeks: eight are shown, from this one on.
    const sundays = see({ days: Array.from({ length: 10 }, (_, n) => ({ date: addDays('2026-12-13', 7 * n), minutes: 0 as const })), first: null }, {}, book);
    expect(sundays.afterWeeks.map((w) => w.week)).toEqual(Array.from({ length: WEEKS_AFTER_WEEKS }, (_, n) => n + 2));
    expect(JSON.stringify(p).length).toBeLessThan(12_000);
    // A finish ten months off or more is said with its year.
    expect(p.variants![0]!.line).toMatch(/^No reading on those 3 days\. You’d finish all 500 by \w{3} \d+ \w{3} 2028, after your exit exam on Sat 15 May\.$/);
  });
});
