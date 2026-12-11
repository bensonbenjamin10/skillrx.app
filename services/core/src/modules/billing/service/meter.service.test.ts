import { describe, expect, it } from 'vitest';
import type { AnswerKeyService } from '../../content';
import type { DoctorZoneService, TasterService } from '../../path';
import type { ActiveEntitlement, Beat, BeatDecision, DayOpening, StoredDay, StoredStop } from '../domain/model';
import type { Entitlements } from '../repository/entitlements';
import type { BeatOutcome, MeterStore } from '../repository/meter';
import { billingConfig } from './config';
import { MeterService } from './meter.service';
import { ReadingAccessService } from './reading-access.service';

const DOC = '00000000-0000-4000-8000-000000000001';
const BLOCKS = ['b1', 'b2', 'b3', 'b4', 'b5'];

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
  async beat(doctorId: string, b: Beat, open: (l: { startsAt: Date; endsAt: Date } | null) => DayOpening, decide: (d: StoredDay) => BeatDecision, now: Date): Promise<BeatOutcome> {
    const seen = this.beats.get(b.id);
    if (seen) return { kind: seen === doctorId ? 'replayed' : 'foreign' };
    let day = await this.current(doctorId, now);
    if (!day) {
      const o = open(this.days.at(-1) ?? null);
      day = { id: `d${this.days.length}`, doctorId, ...o.window, usedSeconds: 0, allowanceSeconds: o.freeSeconds, lastBeatAt: null };
      this.days.push(day);
    }
    const r = decide(day);
    this.beats.set(b.id, doctorId);
    day.usedSeconds += r.counted;
    if (r.counted > 0) day.lastBeatAt = r.cursor;
    if (r.stop && !this.stops.has(`${day.id}/${b.topicSlug}`)) this.stops.set(`${day.id}/${b.topicSlug}`, { topicSlug: b.topicSlug, blockId: b.blockId, blockIndex: b.blockIndex });
    return { kind: 'recorded', day };
  }
}

function setup(plan: ActiveEntitlement | null = null) {
  const store = new FakeStore();
  const ents: Entitlements = { active: async () => plan };
  const taster = { isTaster: (s: string) => s === 'taster' } as unknown as TasterService;
  const zones = { zoneOf: async () => 'Asia/Kolkata' } as unknown as DoctorZoneService;
  const keys = { liveKey: async (slug: string) => (slug === 'gone' ? null : { blockIds: BLOCKS }) } as unknown as AnswerKeyService;
  const meter = new MeterService(store, ents, billingConfig(undefined), taster, zones, keys);
  return { store, meter, access: new ReadingAccessService(meter) };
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
  it('a fresh day: 15 free minutes, nothing used, free; it comes back at 6 am IST', async () => {
    const { meter } = setup();
    const m = await meter.meter(DOC, at(0));
    expect(m).toMatchObject({ state: 'free', allowanceSeconds: 900, usedSeconds: 0, remainingSeconds: 900, lastMinutesSeconds: 300, timezone: 'Asia/Kolkata' });
    expect(m.resetsAt).toBe('2026-12-12T00:30:00.000Z');
  });

  it('the taster is exempt: its beats count nothing', async () => {
    const { meter } = setup();
    const m = await read(meter, 'taster', 0, 20);
    expect(m.state).toBe('exempt');
    expect((await meter.meter(DOC, at(21))).usedSeconds).toBe(0);
  });

  it('a doctor with a plan is unlimited and nothing is counted', async () => {
    const { meter, store } = setup({ plan: 'yearly', periodEnd: at(60 * 24 * 365), source: 'grant' });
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

describe('reading access at the limit', () => {
  const step = (atBlockId: string, savedBlockId: string | null = null, topicSlug = 'topic') => ({ topicSlug, blockIds: BLOCKS, atBlockId, savedBlockId });

  it('before the limit anything is recorded; at the limit only up to the stop block or the place reached', async () => {
    const { meter, access } = setup();
    await expect(access.assertMayRecord(DOC, step('b5'), at(1))).resolves.toBeUndefined();
    await read(meter, 'topic', 0, 15, 'b3');
    await expect(access.assertMayRecord(DOC, step('b3'), at(16))).resolves.toBeUndefined();
    await expect(access.assertMayRecord(DOC, step('b4'), at(16))).rejects.toMatchObject({ code: 'METER_LIMIT' });
    await expect(access.assertMayRecord(DOC, step('b4', 'b4'), at(16))).resolves.toBeUndefined();
    // Another metered topic opened after the limit: nothing new; the taster stays open.
    await expect(access.assertMayRecord(DOC, step('b1', null, 'other'), at(16))).rejects.toMatchObject({ code: 'METER_LIMIT' });
    await expect(access.assertMayRecord(DOC, step('b5', null, 'taster'), at(16))).resolves.toBeUndefined();
  });

  it('the next reading day opens it again', async () => {
    const { meter, access } = setup();
    await read(meter, 'topic', 0, 15, 'b3');
    await expect(access.assertMayRecord(DOC, step('b5'), at(60 * 24))).resolves.toBeUndefined();
    expect((await meter.meter(DOC, at(60 * 24))).state).toBe('free');
  });
});
