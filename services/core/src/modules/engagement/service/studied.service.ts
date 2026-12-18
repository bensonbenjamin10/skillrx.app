import { Inject, Injectable } from '@nestjs/common';
import { StudyActivityService } from '../../learning';
import { log } from '../../../platform/log';
import { STUDIED_WITHIN_MS, studiedMoment } from '../domain/report';
import { MESSAGE_LOG, type MessageLog } from '../repository/message-log';

/** Messages looked at per sweep, oldest first: far above a minute's worth of new ones. */
export const SWEEP_LIMIT = 5000;

/**
 * Stamps "studied within 6 hours" on each sent message while its window is open (R1-211): the doctor's latest study
 * moment, once it falls after the message. Run by the reminders tick every minute, so study is seen before a later
 * read of the same note overwrites its moment. A failure is logged and tried again next minute.
 */
@Injectable()
export class StudiedStamps {
  constructor(
    @Inject(MESSAGE_LOG) private readonly messages: MessageLog,
    @Inject(StudyActivityService) private readonly activity: StudyActivityService,
  ) {}

  async sweep(now: Date): Promise<number> {
    try {
      const open = await this.messages.openWindows(new Date(now.getTime() - STUDIED_WITHIN_MS), SWEEP_LIMIT);
      if (!open.length) return 0;
      const active = await this.activity.lastActive(open.map((m) => m.doctorId));
      const stamps = open.flatMap((m) => {
        const at = studiedMoment(m.settledAt, active.get(m.doctorId));
        return at ? [{ id: m.id, at }] : [];
      });
      await this.messages.stampStudied(stamps);
      return stamps.length;
    } catch (e) {
      log.error('NUDGE_STUDIED_FAILED', e instanceof Error ? e.message : String(e));
      return 0;
    }
  }
}
