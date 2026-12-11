import { Inject, Injectable } from '@nestjs/common';
import { INDIA_TIME_ZONE } from '@skillrx/contracts';
import { REMINDERS, type Reminders } from '../repository/profiles';

/**
 * The doctor's time zone, as their device last sent it with the profile (India when they never did). Other contexts
 * (the meter cuts reading days in it) ask here through modules/path/index.ts; they never read path's tables.
 */
@Injectable()
export class DoctorZoneService {
  constructor(@Inject(REMINDERS) private readonly reminders: Reminders) {}

  async zoneOf(doctorId: string): Promise<string> {
    return (await this.reminders.settings(doctorId)).timezone ?? INDIA_TIME_ZONE;
  }
}
