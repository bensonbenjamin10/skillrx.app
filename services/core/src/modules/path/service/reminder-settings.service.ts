import { Inject, Injectable } from '@nestjs/common';
import type { PutReminderBody, Reminder } from '@skillrx/contracts';
import { REMINDERS, type Reminders } from '../repository/profiles';
import { ProfileService } from './profile.service';

/**
 * The daily reminder's time and channels, for engagement's Me → Notifications (R1-212) and its WhatsApp STOP: path
 * keeps them on the profile row; engagement decides the rest of the doctor's notifications around them.
 */
@Injectable()
export class ReminderSettingsService {
  constructor(
    @Inject(ProfileService) private readonly profiles: ProfileService,
    @Inject(REMINDERS) private readonly reminders: Reminders,
  ) {}

  /** The doctor's reminder, or null when none is set. */
  async get(doctorId: string): Promise<Reminder | null> {
    return (await this.reminders.settings(doctorId)).reminder;
  }

  /** Sets or turns off the reminder, as `PUT /v1/path/reminder` does (VALIDATION_FAILED before onboarding is finished). */
  async set(doctorId: string, body: PutReminderBody, now = new Date()): Promise<Reminder | null> {
    return (await this.profiles.setReminder(doctorId, body, now)).reminder;
  }

  /** Turns the reminder's WhatsApp on or off (a STOP or START reply). False when no reminder is set. */
  setWhatsapp(doctorId: string, on: boolean, now = new Date()): Promise<boolean> {
    return this.reminders.setReminderWhatsapp(doctorId, on, now);
  }
}
