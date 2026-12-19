import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DELIVERIES, type Deliveries, type SettledDelivery, type WaitingPush } from '../repository/deliveries';
import { PUSH_DEVICES, type PushDevices } from '../repository/devices';
import { PUSH, type PushPort, WHATSAPP, type WhatsAppPort } from './channels';

const MIN = 60_000;
/** Expo has a receipt ready about 15 minutes after the ticket, and keeps it 24 hours. */
export const RECEIPT_AFTER_MS = 15 * MIN;
export const RECEIPT_KEPT_MS = 24 * 60 * MIN;
/** A WhatsApp message with no final status after 3 days never gets one (the callback was lost, or never asked for). */
export const WHATSAPP_STATUS_KEPT_MS = 3 * 24 * 60 * MIN;
/** How often the receipts are read (the caller may ask every minute). */
export const SWEEP_EVERY_MS = 5 * MIN;
/** Push tickets read per page, pages per sweep, and rows deleted per sweep. */
const PAGE = 3000;
const PAGES = 3;
const PRUNE_MAX = 50_000;
const DEAD_CHUNK = 500;
/** How long a message's record is kept. */
const KEEP_MS = 30 * 24 * 60 * MIN;

/**
 * What the providers said became of each message (R1-211 part 2). Expo's receipts are read by `sweep` (a token reported
 * dead is deleted, unless the app registered it again since); Twilio posts each WhatsApp status to `whatsappStatus`.
 * Settled outcomes are handed back to the caller by `settled` and `markReported`, at least once (a hand-back that fails
 * comes again): messaging delivers, and the caller keeps its own counts. `sweep` runs only when the caller's tick runs.
 */
@Injectable()
export class DeliveryReceiptsService {
  private lastSweep = 0;
  constructor(
    @Inject(DELIVERIES) private readonly deliveries: Deliveries,
    @Inject(PUSH_DEVICES) private readonly devices: PushDevices,
    @Inject(PUSH) private readonly pushPort: PushPort,
    @Inject(WHATSAPP) private readonly whatsappPort: WhatsAppPort | null,
  ) {}

  /**
   * At most every 5 minutes: reads Expo's receipts for tickets 15 minutes to 24 hours old (up to 3 pages of 3,000, page
   * after page, so tickets Expo keeps leaving out cannot hold back newer ones); then closes what never got an answer
   * (push after 24 hours, WhatsApp after 3 days) as NO_RECEIPT, and deletes records over 30 days old.
   */
  async sweep(now: Date): Promise<void> {
    if (now.getTime() - this.lastSweep < SWEEP_EVERY_MS) return;
    this.lastSweep = now.getTime();
    const from = new Date(now.getTime() - RECEIPT_KEPT_MS);
    const to = new Date(now.getTime() - RECEIPT_AFTER_MS);
    let asked = 0;
    let settled = 0;
    let removed = 0;
    let after: WaitingPush | undefined;
    for (let page = 0; page < PAGES; page++) {
      const open = await this.deliveries.openPush(from, to, PAGE, after);
      if (!open.length) break;
      asked += open.length;
      const receipts = await this.pushPort.receipts(open.map((o) => o.providerId));
      const items = open.flatMap((o) => {
        const r = receipts.get(o.providerId);
        return r ? [{ providerId: o.providerId, outcome: r.ok ? ('DELIVERED' as const) : r.code }] : [];
      });
      settled += await this.deliveries.settle('push', items, now);
      const dead = open.filter((o) => o.token && items.some((i) => i.providerId === o.providerId && i.outcome === 'DEVICE_NOT_REGISTERED'));
      for (let i = 0; i < dead.length; i += DEAD_CHUNK) removed += await this.devices.removeStale(dead.slice(i, i + DEAD_CHUNK).map((o) => ({ token: o.token!, sentAt: o.sentAt })));
      if (open.length < PAGE) break;
      after = open[open.length - 1];
    }
    const expired = (await this.deliveries.expire('push', from, now)) + (await this.deliveries.expire('whatsapp', new Date(now.getTime() - WHATSAPP_STATUS_KEPT_MS), now));
    const pruned = await this.deliveries.prune(new Date(now.getTime() - KEEP_MS), PRUNE_MAX);
    if (asked || expired || pruned) log.info('MESSAGING_RECEIPTS_READ', 'push receipts read', { asked, settled, removed, expired, pruned });
  }

  /**
   * A WhatsApp status the provider posted. UNAUTHENTICATED when it is not signed by the provider (the error filter logs
   * it). A final status for a message not recorded yet is kept, and joined to the message when it is recorded.
   */
  async whatsappStatus(params: Readonly<Record<string, string>>, signature: string | undefined, now = new Date()): Promise<void> {
    const status = this.whatsappPort?.readStatus(params, signature) ?? null;
    if (!status) throw new AppError('UNAUTHENTICATED', 'Signature did not match.');
    if (!status.outcome) return;
    if (await this.deliveries.settle('whatsapp', [{ providerId: status.id, outcome: status.outcome }], now)) return;
    if (await this.deliveries.keepEarly('whatsapp', status.id, status.outcome, now))
      log.info('MESSAGING_STATUS_EARLY', 'a WhatsApp status came before its message was recorded; kept for it', { outcome: status.outcome });
  }

  /** Settled messages not yet handed back, oldest first. */
  settled(limit: number): Promise<SettledDelivery[]> {
    return this.deliveries.unreported(limit);
  }

  markReported(ids: readonly string[], now: Date): Promise<void> {
    return this.deliveries.markReported(ids, now);
  }
}
