import { Inject, Injectable } from '@nestjs/common';
import { DeliveryReceiptsService } from '../../messaging';
import { log } from '../../../platform/log';
import { MESSAGE_LOG, type MessageLog } from '../repository/message-log';
import { WhatsAppRepliesService } from './whatsapp-replies.service';

/** Settled deliveries handed back per tick: far above a minute's worth. */
export const RECEIPTS_PER_TICK = 2000;

/**
 * Brings what the providers said became of each message onto the message's row (R1-211 part 2): messaging reads
 * Expo's receipts and Twilio's callbacks; this stamps `push_receipt` / `whatsapp_receipt` for the report. Run by the
 * reminders tick every minute; a failure is logged and tried again next minute.
 */
@Injectable()
export class ReceiptStamps {
  constructor(
    @Inject(MESSAGE_LOG) private readonly messages: MessageLog,
    @Inject(DeliveryReceiptsService) private readonly receipts: DeliveryReceiptsService,
    @Inject(WhatsAppRepliesService) private readonly replies: WhatsAppRepliesService,
  ) {}

  async sweep(now: Date): Promise<number> {
    try {
      await this.receipts.sweep(now);
      const settled = await this.receipts.settled(RECEIPTS_PER_TICK);
      if (!settled.length) return 0;
      await this.messages.stampReceipts(settled.map((d) => ({ id: d.ref, channel: d.channel, outcome: d.outcome })));
      // WhatsApp said she opted out (21610 after sending): marked as her STOP (R1-212). Idempotent if handed back twice.
      await this.replies.optedOut(settled.flatMap((d) => (d.channel === 'whatsapp' && d.outcome === 'WHATSAPP_OPTED_OUT' && d.doctorId ? [d.doctorId] : [])), now);
      await this.receipts.markReported(settled.map((d) => d.id), now);
      return settled.length;
    } catch (e) {
      log.error('NUDGE_RECEIPTS_FAILED', e instanceof Error ? e.message : String(e));
      return 0;
    }
  }
}
