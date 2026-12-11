import { Inject, Injectable } from '@nestjs/common';
import type { Meter, MeterBeatBody, TopicMeter } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { AnswerKeyService } from '../../content';
import { DoctorZoneService, TasterService } from '../../path';
import { BILLING_CONFIG, type BillingConfig } from './config';
import { dayAt, nextDay } from '../domain/day';
import { clampBeat, crossedLimit, remaining, stateOf, type Usage } from '../domain/meter';
import type { StoredDay, StoredStop } from '../domain/model';
import { ENTITLEMENTS, type Entitlements } from '../repository/entitlements';
import { METER_STORE, type MeterStore } from '../repository/meter';

/** The doctor's meter right now: unlimited (a plan), or a reading day with its usage. */
export type Standing = { kind: 'unlimited'; timezone: string } | { kind: 'metered'; day: StoredDay | null; usage: Usage; resetsAt: Date; timezone: string };

/**
 * The reading meter (spine step 12). Counts active reading from the reader's beats in the doctor's reading day, skips
 * the taster and doctors with a plan, and records where free time ran out in a topic so the doctor finishes that block
 * and goes no further (ReadingAccessService refuses progress past it). The app is told the state; it decides nothing.
 */
@Injectable()
export class MeterService {
  constructor(
    @Inject(METER_STORE) private readonly store: MeterStore,
    @Inject(ENTITLEMENTS) private readonly entitlements: Entitlements,
    @Inject(BILLING_CONFIG) private readonly config: BillingConfig,
    @Inject(TasterService) private readonly taster: TasterService,
    @Inject(DoctorZoneService) private readonly zones: DoctorZoneService,
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
  ) {}

  async meter(doctorId: string, now = new Date()): Promise<Meter> {
    return this.wire(await this.standing(doctorId, now));
  }

  async topicMeter(doctorId: string, slug: string, now = new Date()): Promise<TopicMeter> {
    await this.liveBlocks(slug);
    return this.topicWire(doctorId, slug, await this.standing(doctorId, now));
  }

  /**
   * One beat of active reading. Not counted for the taster or a doctor with a plan; counted once per beat id, clamped
   * to the wall clock (domain/meter.ts), in the doctor's running day (opened with its free credit if none runs).
   */
  async beat(doctorId: string, body: MeterBeatBody, now = new Date()): Promise<TopicMeter> {
    const blocks = await this.liveBlocks(body.topicSlug);
    const blockIndex = blocks.indexOf(body.blockId);
    if (blockIndex < 0) throw new AppError('VALIDATION_FAILED', 'That block is not in this note.', [{ path: 'blockId', message: 'not a block of the live version' }]);
    if (this.taster.isTaster(body.topicSlug) || (await this.entitlements.active(doctorId, now)))
      return this.topicWire(doctorId, body.topicSlug, await this.standing(doctorId, now));
    const zone = await this.zones.zoneOf(doctorId);
    const meter = this.config.meter;
    let crossed = false;
    const outcome = await this.store.beat(
      doctorId,
      { id: body.beatId, topicSlug: body.topicSlug, blockId: body.blockId, blockIndex, claimedSeconds: body.seconds },
      (last) => ({ window: nextDay(now, zone, meter.dayStartsAtHour, last), freeSeconds: meter.freeMinutesPerDay * 60 }),
      (day) => {
        const before = { allowanceSeconds: day.allowanceSeconds, usedSeconds: day.usedSeconds };
        if (remaining(before) === 0) return { counted: 0, cursor: day.lastBeatAt ?? now, stop: false };
        const c = clampBeat(body.seconds, day.lastBeatAt, now);
        const counted = Math.min(c.counted, remaining(before));
        const after = { ...before, usedSeconds: before.usedSeconds + counted };
        crossed = crossedLimit(before, after);
        return { counted, cursor: new Date(c.cursor.getTime() - (c.counted - counted) * 1000), stop: crossed };
      },
      now,
    );
    if (outcome.kind === 'foreign') {
      log.warn('METER_BEAT_ID_REUSED', 'a beat id came back from another doctor');
      throw new AppError('CONFLICT', 'That beat id was already used.');
    }
    if (crossed) log.info('METER_LIMIT_REACHED', 'free reading used up for the day; the doctor finishes this block');
    return this.topicWire(doctorId, body.topicSlug, await this.standing(doctorId, now));
  }

  /** Where the doctor stands now: a plan, or today's usage (a day not yet opened reads as unused). */
  async standing(doctorId: string, now: Date): Promise<Standing> {
    const zone = await this.zones.zoneOf(doctorId);
    if (await this.entitlements.active(doctorId, now)) return { kind: 'unlimited', timezone: zone };
    const day = await this.store.current(doctorId, now);
    if (day) return { kind: 'metered', day, usage: day, resetsAt: day.endsAt, timezone: day.timezone };
    const window = dayAt(now, zone, this.config.meter.dayStartsAtHour);
    return { kind: 'metered', day: null, usage: { allowanceSeconds: this.config.meter.freeMinutesPerDay * 60, usedSeconds: 0 }, resetsAt: window.endsAt, timezone: window.timezone };
  }

  /** Where free time ran out in `slug` today, or null. */
  async stopIn(day: StoredDay | null, slug: string): Promise<StoredStop | null> {
    return day ? this.store.stop(day.id, slug) : null;
  }

  isExempt(slug: string): boolean {
    return this.taster.isTaster(slug);
  }

  private wire(s: Standing): Meter {
    const lastMinutesSeconds = this.config.meter.lastMinutes * 60;
    if (s.kind === 'unlimited')
      return { state: 'unlimited', allowanceSeconds: 0, usedSeconds: 0, remainingSeconds: 0, lastMinutesSeconds, resetsAt: null, timezone: s.timezone };
    return {
      state: stateOf(s.usage, this.config.meter.lastMinutes),
      allowanceSeconds: s.usage.allowanceSeconds,
      usedSeconds: Math.min(s.usage.usedSeconds, s.usage.allowanceSeconds),
      remainingSeconds: remaining(s.usage),
      lastMinutesSeconds,
      resetsAt: s.resetsAt.toISOString(),
      timezone: s.timezone,
    };
  }

  private async topicWire(doctorId: string, slug: string, s: Standing): Promise<TopicMeter> {
    const base = this.wire(s);
    if (this.isExempt(slug)) return { ...base, state: 'exempt', topicSlug: slug, stopBlockId: null };
    const stop = s.kind === 'metered' && base.state === 'limit' ? await this.stopIn(s.day, slug) : null;
    return { ...base, topicSlug: slug, stopBlockId: stop?.blockId ?? null };
  }

  private async liveBlocks(slug: string): Promise<string[]> {
    const key = await this.keys.liveKey(slug);
    if (!key) throw new AppError('NOT_FOUND', 'This topic is not available.');
    return key.blockIds;
  }
}
