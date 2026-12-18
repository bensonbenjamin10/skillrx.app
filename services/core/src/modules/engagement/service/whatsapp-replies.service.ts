import { Inject, Injectable } from '@nestjs/common';
import { log } from '../../../platform/log';
import type { WhatsAppReplies } from '../../../platform/whatsapp-replies';
import { DirectoryService } from '../../identity';
import { ReminderSettingsService } from '../../path';
import { NUDGE_SETTINGS, type NudgeSettingsStore } from '../repository/nudge-settings';

/**
 * STOP and START on the WhatsApp reminder (R1-212). The STOP mark (`whatsapp_stopped_at`) is the authority: while it
 * stands the tick sends her no WhatsApp reminder, whatever the reminder's channels say, and only START clears it
 * (Twilio holds her opt-out until START too, error 21610). So STOP stamps the mark first, then turns path's WhatsApp
 * channel off; START turns the channel back on (if a reminder is set), then clears the mark. The push reminder is
 * not touched.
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
    await this.stopFor(doctorId, now);
    log.info('NUDGE_WHATSAPP_STOPPED', 'she replied STOP: WhatsApp reminder off', { doctorId });
  }

  async start(phoneE164: string, now: Date): Promise<void> {
    const doctorId = await this.doctorOf(phoneE164);
    if (!doctorId) return;
    const on = await this.reminders.setWhatsapp(doctorId, true, now);
    await this.settings.save(doctorId, { whatsappStoppedAt: null }, now);
    log.info('NUDGE_WHATSAPP_STARTED', 'she replied START', { doctorId, reminderSet: on });
  }

  /**
   * The provider refused a WhatsApp reminder because she opted out (21610): a STOP we did not hear (sent before the
   * webhook was set, or to Twilio's own opt-out handling). Marked as if she had replied STOP to us.
   */
  async optedOut(doctorIds: readonly string[], now: Date): Promise<void> {
    for (const doctorId of new Set(doctorIds)) {
      await this.stopFor(doctorId, now);
      log.info('NUDGE_WHATSAPP_OPTED_OUT', 'the provider holds her opt-out: WhatsApp reminder off', { doctorId });
    }
  }

  private async stopFor(doctorId: string, now: Date): Promise<void> {
    await this.settings.save(doctorId, { whatsappStoppedAt: now }, now);
    await this.reminders.setWhatsapp(doctorId, false, now);
  }

  private async doctorOf(phoneE164: string): Promise<string | null> {
    const id = await this.directory.idByPhone(phoneE164);
    if (!id) log.info('NUDGE_WHATSAPP_REPLY_UNKNOWN', 'a WhatsApp reply from a number with no account');
    return id;
  }
}
