import { Module } from '@nestjs/common';
import { MessagingModule } from '../messaging';
import { PathModule } from '../path';
import { REMINDER_LOG } from './repository/reminders';
import { DrizzleReminderLog } from './repository/reminders.repository';
import { ReminderScheduler } from './service/reminder-scheduler.service';
import { RemindersService } from './service/reminders.service';
import { EngagementEraser } from './repository/eraser.repository';

/**
 * Owns Rx's daily reminder (spine step 9 → 10) and, later, nudges: what to send and when. Reads Today and the reminder
 * audience through path's services, the doctor's name and phone through identity's, and delivers through messaging.
 */
@Module({
  imports: [PathModule, MessagingModule],
  providers: [RemindersService, ReminderScheduler, { provide: REMINDER_LOG, useClass: DrizzleReminderLog }, EngagementEraser],
  exports: [RemindersService, EngagementEraser],
})
export class EngagementModule {}
