import { Inject, Injectable } from '@nestjs/common';
import { REMINDER_AUDIENCE, type ReminderAudience, type ReminderSubscriber } from '../repository/profiles';

export type { ReminderSubscriber };

/**
 * Who chose a daily reminder, for engagement's scheduler (R1-13): it asks here, by zone and wall-clock time, and never
 * reads path's tables. Only finished doctors with a time, a zone and a channel on are listed; reminder off is none.
 */
@Injectable()
export class ReminderAudienceService {
  constructor(@Inject(REMINDER_AUDIENCE) private readonly audience: ReminderAudience) {}

  zones(): Promise<string[]> {
    return this.audience.reminderZones();
  }

  at(zone: string, times: readonly string[]): Promise<ReminderSubscriber[]> {
    return this.audience.remindersAt(zone, times);
  }
}
