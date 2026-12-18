import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import type { Allowance, ReadingAllowance, ReadingGate, ReadingStep, ReadingVerdict } from '../../../platform/reading';
import { mayRecordAt, mayRecordAtListen, remaining, sectionEnds, stopIndex } from '../domain/meter';
import { MeterService } from './meter.service';

/**
 * The server rule that makes the limit hold against a client that ignores the meter (spine step 12). Learning asks
 * here through the READING_GATE port (bound in app.module.ts) before it records a reading position or a new answer.
 *
 * In a metered topic, the step first charges the reading time since the doctor's counting cursor (the beats' cursor
 * and lock), so blocking the beats does not stop the meter. At the limit the step is refused with 402 METER_LIMIT
 * unless it is at or before the later of the block where free time ran out in this topic and the furthest block the
 * doctor had reached. The topic itself still opens: what the doctor already read is never taken away.
 */
@Injectable()
export class ReadingAccessService implements ReadingGate, ReadingAllowance {
  constructor(@Inject(MeterService) private readonly meter: MeterService) {}

  async record(doctorId: string, step: ReadingStep, now = new Date()): Promise<ReadingVerdict> {
    if (this.meter.isExempt(step.topicSlug) || (await this.meter.entitled(doctorId, now))) return { metered: false };
    const indexOf = (id: string | null) => (id === null ? -1 : step.blockIds.indexOf(id));
    const at = indexOf(step.atBlockId);
    const furthest = indexOf(step.furthestBlockId);
    // A listen-place save (R1-25 P4 rule, saved by P5) is let through by the listen rule; reading never inherits it,
    // because the stop kept is always the block rule's (review L1) and only a listen save extends it to its section.
    const ends = step.mode === 'listen' ? sectionEnds(step.blockIds, step.sectionIds ?? []) : null;
    const rule = this.meter.listenStop;
    const stopAt = stopIndex(at, furthest);
    const day = await this.meter.chargeProgress(doctorId, step.topicSlug, { blockId: step.blockIds[stopAt]!, blockIndex: stopAt }, now);
    if (remaining(day) > 0) return { metered: true };
    const stop = await this.meter.stopIn(day, step.topicSlug);
    // A stop block a later version dropped keeps the place it had.
    const stopHere = stop ? (indexOf(stop.blockId) >= 0 ? indexOf(stop.blockId) : stop.blockIndex) : null;
    const reached = furthest >= 0 ? furthest : null;
    if (ends ? mayRecordAtListen(rule, at, stopHere, reached, ends) : mayRecordAt(at, stopHere, reached)) return { metered: true };
    log.info('METER_LIMIT', 'refused progress past the block where free reading ran out');
    throw new AppError('METER_LIMIT', "Today's free reading is used up. Your place is saved.");
  }

  /** `record`'s rule without its charge (READING_GATE `opens`): reading the meter is free, so this asks once for all steps. */
  async opens(doctorId: string, steps: readonly ReadingStep[], now = new Date()): Promise<boolean[]> {
    if (!steps.length) return [];
    const s = await this.meter.standing(doctorId, now);
    // One read of where free time ran out per note, however many steps are in it.
    const stops = new Map<string, ReturnType<MeterService['stopIn']>>();
    return Promise.all(
      steps.map(async (step) => {
        if (s.kind === 'unlimited' || this.meter.isExempt(step.topicSlug) || remaining(s.usage) > 0) return true;
        const indexOf = (id: string | null) => (id === null ? -1 : step.blockIds.indexOf(id));
        if (!stops.has(step.topicSlug)) stops.set(step.topicSlug, this.meter.stopIn(s.day, step.topicSlug));
        const stop = await stops.get(step.topicSlug)!;
        const stopHere = stop ? (indexOf(stop.blockId) >= 0 ? indexOf(stop.blockId) : stop.blockIndex) : null;
        const furthest = indexOf(step.furthestBlockId);
        return mayRecordAt(indexOf(step.atBlockId), stopHere, furthest >= 0 ? furthest : null);
      }),
    );
  }

  async openEverywhere(doctorId: string, now = new Date()): Promise<boolean> {
    const s = await this.meter.standing(doctorId, now);
    return s.kind === 'unlimited' || remaining(s.usage) > 0;
  }

  /**
   * `record`'s first question without a step (READING_ALLOWANCE `metering`): one read of the doctor's plan, then the
   * taster rule per note. The Library marks its rows with it (R1-186).
   */
  async metering(doctorId: string, now = new Date()): Promise<(topicSlug: string) => boolean> {
    if (await this.meter.entitled(doctorId, now)) return () => false;
    return (topicSlug) => !this.meter.isExempt(topicSlug);
  }

  /** What the doctor may read in a day (READING_ALLOWANCE: path's "Your weeks" asks before a day is set longer). */
  async allowance(doctorId: string, now = new Date()): Promise<Allowance> {
    return { entitled: await this.meter.entitled(doctorId, now), freeMinutesPerDay: this.meter.freeMinutesPerDay };
  }
}
