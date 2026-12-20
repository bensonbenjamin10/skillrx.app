import { Module } from '@nestjs/common';
import { WebsiteKeyGuard } from '../../platform/website-key.guard';
import { AiModule } from '../ai';
import { CurriculumModule } from '../curriculum';
import { LearningModule } from '../learning';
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
import { OpensController } from './http/opens.controller';
import { NudgeReportController } from './http/nudge-report.controller';
import { NotificationsController } from './http/notifications.controller';
import { NUDGE_SETTINGS } from './repository/nudge-settings';
import { DrizzleNudgeSettings } from './repository/nudge-settings.repository';
import { MESSAGE_LOG } from './repository/message-log';
import { DrizzleMessageLog } from './repository/message-log.repository';
import { NudgeGate } from './service/nudge-gate.service';
import { RxLines } from './service/rx-lines.service';
import { OpensService } from './service/opens.service';
import { NudgeReportService } from './service/nudge-report.service';
import { NotificationsService } from './service/notifications.service';
import { WhatsAppRepliesService } from './service/whatsapp-replies.service';
import { ReceiptStamps } from './service/receipt-stamps.service';
import { StudiedStamps } from './service/studied.service';

/**
 * Owns Rx's daily reminder (spine step 9 → 10) and nudges (R1-211): what to send and when, the pause, the "away" rule,
 * the message ids and the counts, and the doctor's own settings (Me → Notifications, STOP and START, R1-212). Reads Today, the reminder audience and the days off through path's services, study
 * moments through learning's, the doctor's name and phone through identity's, and delivers through messaging.
 * Also owns the website's "Tell me when it opens" list (ADR-0022); its PHONE_SEALER comes from the composition root.
 */
@Module({
  imports: [PathModule, MessagingModule, CurriculumModule, LearningModule, AiModule],
  controllers: [WaitlistController, OpensController, NudgeReportController, NotificationsController],
  providers: [
    RemindersService,
    ReminderScheduler,
    { provide: REMINDER_LOG, useClass: DrizzleReminderLog },
    NudgeGate,
    RxLines,
    OpensService,
    NudgeReportService,
    NotificationsService,
    WhatsAppRepliesService,
    StudiedStamps,
    ReceiptStamps,
    { provide: NUDGE_SETTINGS, useClass: DrizzleNudgeSettings },
    { provide: MESSAGE_LOG, useClass: DrizzleMessageLog },
    EngagementEraser,
    WaitlistService,
    WaitlistScheduler,
    WebsiteKeyGuard,
    { provide: WAITLIST_STORE, useClass: DrizzleWaitlist },
  ],
  exports: [RemindersService, EngagementEraser, WaitlistService, WhatsAppRepliesService],
})
export class EngagementModule {}
