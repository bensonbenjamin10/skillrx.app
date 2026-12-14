import { describe, expect, it } from 'vitest';
import type { AnswerKeyService } from '../../content';
import type { DoctorZoneService, TasterService } from '../../path';
import type { ActiveEntitlement, BeatDecision, Charge, DayOpening, StoredDay, StoredStop } from '../domain/model';
import type { Entitlements } from '../repository/entitlements';
import type { BeatOutcome, MeterStore } from '../repository/meter';
import { billingConfig } from './config';
import { MeterService } from './meter.service';
import { ReadingAccessService } from './reading-access.service';

const DOC = '00000000-0000-4000-8000-000000000001';
const BLOCKS = ['b1', 'b2', 'b3', 'b4', 'b5'];
/** Two sections: b1–b3 and b4–b5 (b1 and b4 are level-1 headings). */
const SECTIONS = ['b1', 'b4'];

/** An in-memory store with the repository's semantics (one day at a time, beats once by id, one stop per topic). */
class FakeStore implements MeterStore {
  days: StoredDay[] = [];
  beats = new Map<string, string>();
  stops = new Map<string, StoredStop>();
  async current(_d: string, now: Date) {
    return this.days.find((d) => d.startsAt <= now && d.endsAt > now) ?? null;
  }
  async stop(dayId: string, slug: string) {
    return this.stops.get(`${dayId}/${slug}`) ?? null;
  }
  async charge(doctorId: string, b: Charge, open: (l: { startsAt: Date; endsAt: Date } | null) => DayOpening, decide: (d: StoredDay) => BeatDecision, now: Date): Promise<BeatOutcome> {
    const seen = b.beat ? this.beats.get(b.beat.id) : undefined;
    if (seen) return { kind: seen === doctorId ? 'replayed' : 'foreign' };
    let day = await this.current(doctorId, now);
    if (!day) {
      const o = open(this.days.at(-1) ?? null);
      day = { id: `d${this.days.length}`, doctorId, ...o.window, usedSeconds: 0, allowanceSeconds: o.freeSeconds, lastBeatAt: null };
      this.days.push(day);
    }
    const r = decide(day);
    if (b.beat) this.beats.set(b.beat.id, doctorId);
    day.usedSeconds += r.counted;
    if (r.counted > 0) day.lastBeatAt = r.cursor;
    if (r.stop && !this.stops.has(`${day.id}/${b.topicSlug}`)) this.stops.set(`${day.id}/${b.topicSlug}`, { topicSlug: b.topicSlug, ...b.stopAt });
    return { kind: 'recorded', day };
  }
  async listened(): Promise<never> {
    throw new Error('offline spans are tested against Postgres (listen-meter.integration.test.ts)');
  }
}

function setup(plan: ActiveEntitlement | null = null, on: { store?: FakeStore; dayStartsAtHour?: number; listenStop?: 'block' | 'section' } = {}) {
  const store = on.store ?? new FakeStore();
  const ents = { active: async () => plan } as Pick<Entitlements, 'active'> as Entitlements;
  const taster = { isTaster: (s: string) => s === 'taster' } as unknown as TasterService;
  const zones = { zoneOf: async () => 'Asia/Kolkata' } as unknown as DoctorZoneService;
  const keys = { liveKey: async (slug: string) => (slug === 'gone' ? null : { blockIds: BLOCKS, sectionIds: SECTIONS }) } as unknown as AnswerKeyService;
  // How far learning holds the doctor reached, per topic (the READING_PLACES port).
  const reached = new Map<string, string>([['topic', 'b3']]);
  const places = { furthestBlockId: async (_d: string, slug: string) => reached.get(slug) ?? null };
  const base = billingConfig(undefined);
  const config = { ...base, meter: { ...base.meter, dayStartsAtHour: on.dayStartsAtHour ?? base.meter.dayStartsAtHour, listenStop: on.listenStop ?? base.meter.listenStop } };
  const meter = new MeterService(store, ents, config, taster, zones, keys, places);
  return { store, meter, reached, access: new ReadingAccessService(meter) };
}

let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
const at = (min: number) => new Date(Date.UTC(2026, 11, 11, 6, 0, 0) + min * 60_000); // 11:30 IST onwards
/** Reads `minutes` of a topic in 30 s beats, one every 30 s of real time, starting at minute `from`. */
async function read(meter: MeterService, slug: string, from: number, minutes: number, block = 'b2') {
  let last;
  for (let i = 1; i <= minutes * 2; i++) last = await meter.beat(DOC, { beatId: id(), topicSlug: slug, blockId: block, seconds: 30 }, at(from + i / 2));
  return last!;
}

describe('the meter', () => {
  it('a fresh day: 15 free minutes, nothing used, free; it comes back at 4 am IST', async () => {
    const { meter } = setup();
    const m = await meter.meter(DOC, at(0));
    expect(m).toMatchObject({ state: 'free', allowanceSeconds: 900, usedSeconds: 0, remainingSeconds: 900, lastMinutesSeconds: 300, timezone: 'Asia/Kolkata' });
    expect(m.resetsAt).toBe('2026-12-11T22:30:00.000Z');
  });

  it('the taster is exempt: its beats count nothing', async () => {
    const { meter } = setup();
    const m = await read(meter, 'taster', 0, 20);
    expect(m.state).toBe('exempt');
    expect((await meter.meter(DOC, at(21))).usedSeconds).toBe(0);
  });

  it('a doctor with a plan is unlimited and nothing is counted', async () => {
    const { meter, store } = setup({ plan: 'yearly', periodEnd: at(60 * 24 * 365), source: 'grant', willRenew: false });
    expect((await read(meter, 'topic', 0, 20)).state).toBe('unlimited');
    expect(store.days).toHaveLength(0);
  });

  it('free → lastFive after 10 minutes → limit after 15, with the stop at the block the doctor was in', async () => {
    const { meter } = setup();
    expect((await read(meter, 'topic', 0, 9.5)).state).toBe('free');
    expect((await read(meter, 'topic', 9.5, 0.5)).state).toBe('lastFive');
    const end = await read(meter, 'topic', 10, 5, 'b3');
    expect(end).toMatchObject({ state: 'limit', usedSeconds: 900, remainingSeconds: 0, stopBlockId: 'b3' });
    // Reading on counts nothing more.
    expect((await read(meter, 'topic', 15, 2, 'b3')).usedSeconds).toBe(900);
  });

  it('a replayed beat counts once; another doctor’s beat id is refused', async () => {
    const { meter } = setup();
    const beatId = id();
    await meter.beat(DOC, { beatId, topicSlug: 'topic', blockId: 'b1', seconds: 30 }, at(1));
    expect((await meter.beat(DOC, { beatId, topicSlug: 'topic', blockId: 'b1', seconds: 30 }, at(2))).usedSeconds).toBe(30);
    await expect(meter.beat('00000000-0000-4000-8000-0000000000ff', { beatId, topicSlug: 'topic', blockId: 'b1', seconds: 30 }, at(2))).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('a beat for an unknown topic or block is refused', async () => {
    const { meter } = setup();
    await expect(meter.beat(DOC, { beatId: id(), topicSlug: 'gone', blockId: 'b1', seconds: 30 }, at(1))).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(meter.beat(DOC, { beatId: id(), topicSlug: 'topic', blockId: 'zz', seconds: 30 }, at(1))).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
  });
});

describe('listening on the meter (R1-25 P4)', () => {
  const listen = (meter: MeterService, from: number, minutes: number, block: string) =>
    (async () => {
      let last;
      for (let i = 1; i <= minutes * 2; i++) last = await meter.beat(DOC, { beatId: id(), topicSlug: 'topic', blockId: block, seconds: 30, mode: 'listen' }, at(from + i / 2));
      return last!;
    })();

  it('listen beats count by clock like reading; the topic meter says when the warning is due and the stop rule', async () => {
    const { meter, store } = setup();
    const start = await meter.topicMeter(DOC, 'topic', at(0));
    expect(start).toMatchObject({ state: 'free', warnInSeconds: 600, listenStop: 'block' });
    expect(await listen(meter, 0, 4, 'b2')).toMatchObject({ state: 'free', usedSeconds: 240, warnInSeconds: 360 });
    expect(await listen(meter, 4, 6, 'b2')).toMatchObject({ state: 'lastFive', warnInSeconds: 0 });
    expect(store.beats.size).toBe(20);
  });

  it('block rule (the default): listening stops at the end of the block playing, as reading does', async () => {
    const { meter } = setup();
    expect(await listen(meter, 0, 15, 'b2')).toMatchObject({ state: 'limit', usedSeconds: 900, stopBlockId: 'b2', warnInSeconds: 0 });
  });

  it('section rule (the switch): the stop kept is the block; listening may finish its section, reading may not (review L1)', async () => {
    const { meter, access } = setup(null, { listenStop: 'section' });
    // A listen beat uses up the day at b2: the stop kept is b2 (the block rule) whatever the listen rule.
    expect(await listen(meter, 0, 15, 'b2')).toMatchObject({ state: 'limit', stopBlockId: 'b2', listenStop: 'section' });
    const step = (atBlockId: string, mode?: 'listen') => ({ topicSlug: 'topic', blockIds: BLOCKS, atBlockId, furthestBlockId: 'b2', mode, sectionIds: SECTIONS });
    // Reading past the block is refused, though listening crossed the limit under the section rule.
    await expect(access.record(DOC, step('b3'), at(16))).rejects.toMatchObject({ code: 'METER_LIMIT' });
    // Listening plays on to the end of b2's section (b3), and no further.
    await expect(access.record(DOC, step('b3', 'listen'), at(16))).resolves.toEqual({ metered: true });
    await expect(access.record(DOC, step('b4', 'listen'), at(16))).rejects.toMatchObject({ code: 'METER_LIMIT' });
  });

  it('the section rule is still capped by reach: a listen beat naming a far block keeps the block one past reach', async () => {
    const { meter, reached } = setup(null, { listenStop: 'section' });
    reached.set('topic', 'b1');
    expect(await listen(meter, 0, 15, 'b5')).toMatchObject({ state: 'limit', stopBlockId: 'b2' });
  });

  it('a listen-place save (mode listen) uses the listen rule at the gate; a reading save keeps the block rule', async () => {
    const { meter, access } = setup(null, { listenStop: 'section' });
    await read(meter, 'topic', 0, 15, 'b2'); // reading ran out at b2
    const step = (atBlockId: string, mode?: 'listen') => ({ topicSlug: 'topic', blockIds: BLOCKS, atBlockId, furthestBlockId: 'b2', mode, sectionIds: SECTIONS });
    await expect(access.record(DOC, step('b3'), at(16))).rejects.toMatchObject({ code: 'METER_LIMIT' });
    await expect(access.record(DOC, step('b3', 'listen'), at(16))).resolves.toEqual({ metered: true });
    await expect(access.record(DOC, step('b4', 'listen'), at(16))).rejects.toMatchObject({ code: 'METER_LIMIT' });
  });

  it('the taster and a plan: nothing counted, no warning due', async () => {
    const { meter } = setup();
    expect(await meter.topicMeter(DOC, 'taster', at(0))).toMatchObject({ state: 'exempt', warnInSeconds: null });
    const paid = setup({ plan: 'yearly', periodEnd: at(60 * 24 * 365), source: 'grant', willRenew: false });
    expect(await listen(paid.meter, 0, 2, 'b2')).toMatchObject({ state: 'unlimited', warnInSeconds: null });
  });
});

describe('reading access at the limit', () => {
  const step = (atBlockId: string, furthestBlockId: string | null = null, topicSlug = 'topic') => ({ topicSlug, blockIds: BLOCKS, atBlockId, furthestBlockId });

  it('before the limit anything is recorded; at the limit only up to the stop block or the furthest reached', async () => {
    const { meter, access } = setup();
    await expect(access.record(DOC, step('b5'), at(1))).resolves.toEqual({ metered: true });
    await read(meter, 'topic', 1, 15, 'b3');
    await expect(access.record(DOC, step('b3'), at(17))).resolves.toEqual({ metered: true });
    await expect(access.record(DOC, step('b4'), at(17))).rejects.toMatchObject({ code: 'METER_LIMIT' });
    await expect(access.record(DOC, step('b4', 'b4'), at(17))).resolves.toEqual({ metered: true });
    // Another metered topic opened after the limit: nothing new; the taster stays open and is not metered.
    await expect(access.record(DOC, step('b1', null, 'other'), at(17))).rejects.toMatchObject({ code: 'METER_LIMIT' });
    await expect(access.record(DOC, step('b5', null, 'taster'), at(17))).resolves.toEqual({ metered: false });
  });

  it('`opens` answers as `record` would, without charging: a concept peek\'s "Opens tomorrow" (R1-20b)', async () => {
    const { meter, access, store } = setup();
    const steps = [step('b5'), step('b3'), step('b4', 'b4'), step('b1', null, 'other'), step('b5', null, 'taster')];
    expect(await access.opens(DOC, steps, at(1))).toEqual([true, true, true, true, true]);
    expect(await access.openEverywhere(DOC, at(1))).toBe(true);
    expect(store.days).toHaveLength(0);
    await read(meter, 'topic', 1, 15, 'b3');
    const used = store.days[0]!.usedSeconds;
    expect(await access.opens(DOC, steps, at(17))).toEqual([false, true, true, false, true]);
    expect(await access.openEverywhere(DOC, at(17))).toBe(false);
    expect(await access.opens(DOC, [], at(17))).toEqual([]);
    expect(store.days[0]!.usedSeconds).toBe(used);
    const paid = setup({ plan: 'yearly', periodEnd: at(60 * 24 * 365), source: 'grant', willRenew: false });
    expect(await paid.access.opens(DOC, steps, at(17))).toEqual([true, true, true, true, true]);
    expect(await paid.access.openEverywhere(DOC, at(17))).toBe(true);
  });

  it('scrolling back does not shrink what is open: the furthest reached still counts (M1)', async () => {
    const { meter, access } = setup();
    await read(meter, 'topic', 0, 15, 'b2');
    // The doctor had reached b4, then scrolled back to b2; going forward to b4 again is allowed, b5 is not.
    await expect(access.record(DOC, step('b2', 'b4'), at(16))).resolves.toEqual({ metered: true });
    await expect(access.record(DOC, step('b4', 'b4'), at(16))).resolves.toEqual({ metered: true });
    await expect(access.record(DOC, step('b5', 'b4'), at(16))).rejects.toMatchObject({ code: 'METER_LIMIT' });
  });

  it('a beat naming a far block stops free time no further than one block past the furthest reached (H1)', async () => {
    const { meter, reached } = setup();
    reached.set('topic', 'b1');
    const end = await read(meter, 'topic', 0, 15, 'b5');
    expect(end).toMatchObject({ state: 'limit', stopBlockId: 'b2' });
  });

  it('with no beats at all, position saves and answers still reach the limit (H1)', async () => {
    const { meter, access } = setup();
    for (let i = 1; i <= 15 * 2; i++) await access.record(DOC, step('b2', 'b2'), at(i / 2));
    expect(await meter.topicMeter(DOC, 'topic', at(15.5))).toMatchObject({ state: 'limit', usedSeconds: 900, stopBlockId: 'b2' });
    await expect(access.record(DOC, step('b4', 'b2'), at(16))).rejects.toMatchObject({ code: 'METER_LIMIT' });
  });

  it('beats and saves share one cursor: together they never count more than the clock (H1)', async () => {
    const { meter, access } = setup();
    for (let i = 1; i <= 10; i++) {
      await access.record(DOC, step('b2', 'b2'), at(i / 2 - 0.25));
      await meter.beat(DOC, { beatId: id(), topicSlug: 'topic', blockId: 'b2', seconds: 30 }, at(i / 2));
    }
    // Five minutes of wall time from the first charge (which counted up to a minute back): at most 6 minutes.
    expect((await meter.meter(DOC, at(5))).usedSeconds).toBeLessThanOrEqual(6 * 60);
    expect((await meter.meter(DOC, at(5))).usedSeconds).toBeGreaterThanOrEqual(5 * 60);
  });

  it('the first charge of a day counts from no earlier than the day’s start (L3)', async () => {
    const { meter } = setup();
    // 4:00:20 am IST: 20 s into the day.
    const m = await meter.beat(DOC, { beatId: id(), topicSlug: 'topic', blockId: 'b2', seconds: 60 }, new Date('2026-12-10T22:30:20Z'));
    expect(m.usedSeconds).toBe(20);
  });

  it('the next reading day opens it again', async () => {
    const { meter, access } = setup();
    await read(meter, 'topic', 0, 15, 'b3');
    await expect(access.record(DOC, step('b5'), at(60 * 24))).resolves.toEqual({ metered: true });
    expect((await meter.meter(DOC, at(60 * 24))).state).toBe('free');
  });

  it('when the hour the day turns at changes (6 am to 4 am, D-56), the open day runs to its own end, and the next is 22 hours', async () => {
    // Under 6 am the doctor uses up the day's free time on the morning of the 11th: that day runs to 6 am on the 12th.
    const before = setup(null, { dayStartsAtHour: 6 });
    await read(before.meter, 'topic', 0, 15, 'b3');
    expect(before.store.days[0]).toMatchObject({ startsAt: new Date('2026-12-11T00:30:00Z'), endsAt: new Date('2026-12-12T00:30:00Z') });
    // The same days, now read with 4 am. At 5:10 am on the 12th the stored day still runs: no second free day.
    const after = setup(null, { store: before.store, dayStartsAtHour: 4 });
    const early = await after.meter.meter(DOC, new Date('2026-12-11T23:40:00Z'));
    expect(early).toMatchObject({ state: 'limit', remainingSeconds: 0, resetsAt: '2026-12-12T00:30:00.000Z' });
    // At 6:10 am it is over. The new day starts where the old one ended and ends at 4 am: 22 hours, none lost.
    const m = await after.meter.beat(DOC, { beatId: id(), topicSlug: 'topic', blockId: 'b2', seconds: 30 }, new Date('2026-12-12T00:40:00Z'));
    expect(m).toMatchObject({ state: 'free', resetsAt: '2026-12-12T22:30:00.000Z' });
    expect(after.store.days).toHaveLength(2);
    expect(after.store.days[1]).toMatchObject({ startsAt: new Date('2026-12-12T00:30:00Z'), endsAt: new Date('2026-12-12T22:30:00Z') });
  });
});
