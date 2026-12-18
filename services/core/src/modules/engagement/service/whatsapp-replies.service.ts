import { Inject, Injectable } from '@nestjs/common';
import { log } from '../../../platform/log';
import type { WhatsAppReplies } from '../../../platform/whatsapp-replies';
import { DirectoryService } from '../../identity';
import { ReminderSettingsService } from '../../path';
import { NUDGE_SETTINGS, type NudgeSettingsStore } from '../repository/nudge-settings';

/**
 * STOP and START replies to the WhatsApp reminder (R1-212): STOP turns her WhatsApp reminder off and marks it stopped
 * (Me → Notifications says so); START turns it back on, if a reminder is set. The push reminder is not touched.
 */
@Injectable()
export class WhatsAppRepliesService implements WhatsAppReplies {
  constructor(
    @Inject(DirectoryService) private readonly directory: DirectoryService,
    @Inject(ReminderSettingsService) private readonly reminders: ReminderSettingsService,
    @Inject(NUDGE_SETTINGS) private readonly settings: NudgeSettingsStore,
  ) {}

  async stop(phoneE164: string, now: Date): Promise<void> {
    const doctorId = await this.doctorOf(phoneE164);
    if (!doctorId) return;
    await this.reminders.setWhatsapp(doctorId, false, now);
    await this.settings.save(doctorId, { whatsappStoppedAt: now }, now);
    log.info('NUDGE_WHATSAPP_STOPPED', 'she replied STOP: WhatsApp reminder off', { doctorId });
  }

  async start(phoneE164: string, now: Date): Promise<void> {
    const doctorId = await this.doctorOf(phoneE164);
    if (!doctorId) return;
    const on = await this.reminders.setWhatsapp(doctorId, true, now);
    await this.settings.save(doctorId, { whatsappStoppedAt: null }, now);
    log.info('NUDGE_WHATSAPP_STARTED', 'she replied START', { doctorId, reminderSet: on });
  }

  private async doctorOf(phoneE164: string): Promise<string | null> {
    const id = await this.directory.idByPhone(phoneE164);
    if (!id) log.info('NUDGE_WHATSAPP_REPLY_UNKNOWN', 'a WhatsApp reply from a number with no account');
    return id;
  }
}
