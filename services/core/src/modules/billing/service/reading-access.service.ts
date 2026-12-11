import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import type { ReadingGate, ReadingStep } from '../../learning';
import { mayRecordAt, remaining } from '../domain/meter';
import { MeterService } from './meter.service';

/**
 * The server rule that makes the limit hold against a client that ignores the meter (spine step 12). Learning asks
 * here through its ReadingGate port (bound in app.module.ts) before it records a reading position or an answer. At the limit, in a
 * metered topic, it is refused with 402 METER_LIMIT unless it is at or before the later of the block the doctor was
 * in when free time ran out in this topic and the place they had already reached. The topic itself still opens: what
 * the doctor already read is never taken away.
 */
@Injectable()
export class ReadingAccessService implements ReadingGate {
  constructor(@Inject(MeterService) private readonly meter: MeterService) {}

  async assertMayRecord(doctorId: string, step: ReadingStep, now = new Date()): Promise<void> {
    if (this.meter.isExempt(step.topicSlug)) return;
    const s = await this.meter.standing(doctorId, now);
    if (s.kind === 'unlimited' || remaining(s.usage) > 0) return;
    const stop = await this.meter.stopIn(s.day, step.topicSlug);
    const indexOf = (id: string | null) => (id === null ? null : step.blockIds.indexOf(id) >= 0 ? step.blockIds.indexOf(id) : null);
    // A stop block a later version dropped keeps the place it had.
    const stopAt = stop ? (indexOf(stop.blockId) ?? stop.blockIndex) : null;
    if (mayRecordAt(step.blockIds.indexOf(step.atBlockId), stopAt, indexOf(step.savedBlockId))) return;
    log.info('METER_LIMIT', 'refused progress past the block where free reading ran out');
    throw new AppError('METER_LIMIT', "Today's free reading is used up. Your place is saved.");
  }
}
