import { Inject, Injectable } from '@nestjs/common';
import { type Meter, type MeterBeatBody, type TopicMeter } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { READING_PLACES, type ReadingPlaces } from '../../../platform/reading';
import { AnswerKeyService } from '../../content';
import { DoctorZoneService, TasterService } from '../../path';
import { BILLING_CONFIG, type BillingConfig } from './config';
import { dayAt, nextDay } from '../domain/day';
import { countCharge, crossedLimit, remaining, stateOf, stopIndex, warnIn, type Usage } from '../domain/meter';
import type { ListenStop } from '../domain/meter';
import type { BlockAt, Charge, StoredDay, StoredStop } from '../domain/model';
import type { BeatOutcome } from '../repository/meter';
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
    @Inject(READING_PLACES) private readonly places: ReadingPlaces,
  ) {}

  async meter(doctorId: string, now = new Date()): Promise<Meter> {
    return this.wire(await this.standing(doctorId, now));
  }

  async topicMeter(doctorId: string, slug: string, now = new Date()): Promise<TopicMeter> {
    await this.live(slug);
    return this.topicWire(doctorId, slug, await this.standing(doctorId, now));
  }

  /**
   * One beat of active reading. Not counted for the taster or a doctor with a plan; counted once per beat id, clamped
   * to the wall clock (domain/meter.ts), in the doctor's running day (opened with its free credit if none runs). If it
   * uses up the day, free time stops in this topic at the beat's block, but never more than one block past the
   * furthest block learning holds as reached (a beat naming a far block opens nothing further). A listen beat
   * (`mode: 'listen'`, R1-25 P4) counts the same way and keeps the same block stop (review L1): the listen rule
   * (`listenStop`: the block, or the end of that block's section) is applied when the stop is read for listening, so
   * reading never inherits it.
   */
  async beat(doctorId: string, body: MeterBeatBody, now = new Date()): Promise<TopicMeter> {
    const { blockIds: blocks } = await this.live(body.topicSlug);
    const blockIndex = blocks.indexOf(body.blockId);
    if (blockIndex < 0) throw new AppError('VALIDATION_FAILED', 'That block is not in this note.', [{ path: 'blockId', message: 'not a block of the live version' }]);
    if (this.taster.isTaster(body.topicSlug) || (await this.entitled(doctorId, now)))
      return this.topicWire(doctorId, body.topicSlug, await this.standing(doctorId, now));
    const mode = body.mode ?? 'read';
    const furthest = await this.places.furthestBlockId(doctorId, body.topicSlug, blocks);
    const reached = furthest ? blocks.indexOf(furthest) : -1;
    const stop = stopIndex(blockIndex, reached);
    const outcome = await this.charge(
      doctorId,
      { topicSlug: body.topicSlug, claimedSeconds: body.seconds, stopAt: { blockId: blocks[stop]!, blockIndex: stop }, beat: { id: body.beatId, blockId: body.blockId, mode } },
      now,
    );
    if (outcome.kind === 'foreign') {
      log.warn('METER_BEAT_ID_REUSED', 'a beat id came back from another doctor');
      throw new AppError('CONFLICT', 'That beat id was already used.');
    }
    return this.topicWire(doctorId, body.topicSlug, await this.standing(doctorId, now));
  }

  /**
   * The reading time a position save or a new answer brings in a metered topic (R1-08 review H1): within a session, the
   * time since the doctor's counting cursor, up to a beat's worth, so a reader whose beats never arrive still reaches
   * the limit; at a session start nothing (R1-181: it only marks where the session began, `countCharge`). Shares the
   * beats' cursor and lock, so nothing is counted twice. Returns the day after it.
   */
  async chargeProgress(doctorId: string, topicSlug: string, stopAt: BlockAt, now: Date): Promise<StoredDay> {
    const outcome = await this.charge(doctorId, { topicSlug, claimedSeconds: null, stopAt, beat: null }, now);
    if (outcome.kind !== 'recorded') throw new AppError('INTERNAL', 'A progress charge has no beat id to replay.');
    return outcome.day;
  }

  /** Where listening stops at the limit (config, from domain/meter.ts `LISTEN_STOP`). */
  get listenStop(): ListenStop {
    return this.config.meter.listenStop;
  }

  /** The free reading time of a day, in minutes. */
  get freeMinutesPerDay(): number {
    return this.config.meter.freeMinutesPerDay;
  }

  async entitled(doctorId: string, now: Date): Promise<boolean> {
    return !!(await this.entitlements.active(doctorId, now));
  }

  private async charge(doctorId: string, charge: Charge, now: Date): Promise<BeatOutcome> {
    const zone = await this.zones.zoneOf(doctorId);
    const meter = this.config.meter;
    let crossed = false;
    const outcome = await this.store.charge(
      doctorId,
      charge,
      (last) => ({ window: nextDay(now, zone, meter.dayStartsAtHour, last), freeSeconds: meter.freeMinutesPerDay * 60 }),
      (day) => {
        const before = { allowanceSeconds: day.allowanceSeconds, usedSeconds: day.usedSeconds };
        if (remaining(before) === 0) return { counted: 0, cursor: day.lastBeatAt ?? day.startsAt, stop: false };
        // Nothing before the day's start (L3) or before the session's start (R1-181) is counted.
        const c = countCharge(charge.claimedSeconds, day.lastBeatAt, day.startsAt, now);
        const counted = Math.min(c.counted, remaining(before));
        crossed = crossedLimit(before, { ...before, usedSeconds: before.usedSeconds + counted });
        return { counted, cursor: new Date(c.cursor.getTime() - (c.counted - counted) * 1000), stop: crossed };
      },
      now,
    );
    if (crossed) log.info('METER_LIMIT_REACHED', 'free reading used up for the day; the doctor finishes this block');
    return outcome;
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
    const listenStop = this.listenStop;
    if (this.isExempt(slug)) return { ...base, state: 'exempt', topicSlug: slug, stopBlockId: null, warnInSeconds: null, listenStop };
    const stop = s.kind === 'metered' && base.state === 'limit' ? await this.stopIn(s.day, slug) : null;
    const warnInSeconds = s.kind === 'metered' ? warnIn(s.usage, this.config.meter.lastMinutes) : null;
    return { ...base, topicSlug: slug, stopBlockId: stop?.blockId ?? null, warnInSeconds, listenStop };
  }

  /** The live note's blocks and sections (404 when it is not live). */
  async live(slug: string): Promise<{ blockIds: string[]; sectionIds: string[] }> {
    const key = await this.keys.liveKey(slug);
    if (!key) throw new AppError('NOT_FOUND', 'This topic is not available.');
    return key;
  }
}
