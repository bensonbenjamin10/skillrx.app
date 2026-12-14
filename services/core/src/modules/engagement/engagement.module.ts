import { Module } from '@nestjs/common';
import { WebsiteKeyGuard } from '../../platform/website-key.guard';
import { CurriculumModule } from '../curriculum';
import { MessagingModule } from '../messaging';
import { PathModule } from '../path';
import { REMINDER_LOG } from './repository/reminders';
import { DrizzleReminderLog } from './repository/reminders.repository';
import { ReminderScheduler } from './service/reminder-scheduler.service';
import { RemindersService } from './service/reminders.service';
import { EngagementEraser } from './repository/eraser.repository';
import { WaitlistController } from './http/waitlist.controller';
import { WAITLIST_STORE } from './repository/waitlist';
import { DrizzleWaitlist } from './repository/waitlist.repository';
import { WaitlistScheduler } from './service/waitlist.scheduler';
import { WaitlistService } from './service/waitlist.service';

/**
 * Owns Rx's daily reminder (spine step 9 → 10) and, later, nudges: what to send and when. Reads Today and the reminder
 * audience through path's services, the doctor's name and phone through identity's, and delivers through messaging.
 * Also owns the website's "Tell me when it opens" list (ADR-0022); its PHONE_SEALER comes from the composition root.
 */
@Module({
  imports: [PathModule, MessagingModule, CurriculumModule],
  controllers: [WaitlistController],
  providers: [
    RemindersService,
    ReminderScheduler,
    { provide: REMINDER_LOG, useClass: DrizzleReminderLog },
    EngagementEraser,
    WaitlistService,
    WaitlistScheduler,
    WebsiteKeyGuard,
    { provide: WAITLIST_STORE, useClass: DrizzleWaitlist },
  ],
  exports: [RemindersService, EngagementEraser, WaitlistService],
})
export class EngagementModule {}
