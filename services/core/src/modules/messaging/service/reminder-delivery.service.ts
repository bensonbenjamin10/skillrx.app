import { Inject, Injectable } from '@nestjs/common';
import { log } from '../../../platform/log';
import { type DeliveryOutcome, pushOutcomeOf } from '../domain/delivery';
import { DELIVERIES, type Deliveries, type NewDelivery } from '../repository/deliveries';
import { PUSH_DEVICES, type PushDevices } from '../repository/devices';
import { PUSH, type PushMessage, type PushPort, type PushTicket, WHATSAPP, type WhatsAppPort } from './channels';

/** One doctor's reminder by push: the notification's title and body, the app route a tap opens, and its message id. */
export interface PushReminder {
  doctorId: string;
  title: string;
  body: string;
  url: string;
  /** The message's id (engagement's), carried as `data.m`, and handed back with what became of it. */
  ref?: string;
}

/** One doctor's reminder by WhatsApp: the template's numbered variables, and the message's id. */
export interface WhatsAppReminder {
  doctorId: string;
  phone: string;
  variables: Readonly<Record<string, string>>;
  ref?: string;
}

/**
 * Delivers what engagement decided to send (messaging delivers; it never decides what or when). Push goes to every
 * device the doctor registered, in one batch for many doctors; a token the push service reports dead is deleted.
 * Every message a provider took is recorded with its ticket or SID, for the receipts (DeliveryReceiptsService).
 */
@Injectable()
export class ReminderDeliveryService {
  constructor(
    @Inject(PUSH_DEVICES) private readonly devices: PushDevices,
    @Inject(PUSH) private readonly pushPort: PushPort,
    @Inject(WHATSAPP) private readonly whatsappPort: WhatsAppPort | null,
    @Inject(DELIVERIES) private readonly deliveries: Deliveries,
  ) {}

  /** True when WhatsApp reminders can be sent (the adapter is configured). */
  get whatsappReady(): boolean {
    return this.whatsappPort !== null;
  }

  /** The doctors among these with a phone registered for push: a push to anyone else ends `NO_DEVICE`. */
  async reachableByPush(doctorIds: readonly string[]): Promise<Set<string>> {
    if (!doctorIds.length) return new Set();
    return new Set((await this.devices.tokensOf(doctorIds)).map((t) => t.doctorId));
  }

  /** Pushes each reminder to all of its doctor's devices. Returns each doctor's outcome. */
  async push(items: readonly PushReminder[], now = new Date()): Promise<Map<string, DeliveryOutcome>> {
    const tokens = await this.devices.tokensOf(items.map((i) => i.doctorId));
    const messages: Array<PushMessage & { doctorId: string }> = [];
    for (const item of items)
      for (const t of tokens.filter((x) => x.doctorId === item.doctorId))
        messages.push({ doctorId: item.doctorId, to: t.token, title: item.title, body: item.body, data: item.ref ? { url: item.url, m: item.ref } : { url: item.url } });
    const tickets = messages.length ? await this.pushPort.send(messages.map(({ doctorId: _d, ...m }) => m)) : [];
    const taken: NewDelivery[] = messages.flatMap((m, n) => {
      const t = tickets[n];
      return t?.ok && t.id ? [{ channel: 'push' as const, providerId: t.id, ref: m.data.m ?? null, doctorId: m.doctorId, token: m.to, sentAt: now }] : [];
    });
    await this.keep(taken);
    const isDead = (t: PushTicket | undefined): boolean => !!t && !t.ok && t.code === 'DEVICE_NOT_REGISTERED';
    const dead = messages.filter((_, n) => isDead(tickets[n])).map((m) => m.to);
    if (dead.length) {
      const removed = await this.devices.remove(dead);
      log.info('MESSAGING_PUSH_TOKEN_REMOVED', 'push tokens the push service reported dead were deleted', { removed });
    }
    const out = new Map<string, DeliveryOutcome>();
    for (const item of items) {
      const mine: PushTicket[] = messages.flatMap((m, n) => (m.doctorId === item.doctorId ? [tickets[n] ?? { ok: false, code: 'PUSH_UNAVAILABLE' }] : []));
      out.set(item.doctorId, pushOutcomeOf(mine));
    }
    return out;
  }

  /** Sends the WhatsApp reminder template. WHATSAPP_NOT_CONFIGURED when the adapter is not set up. */
  async whatsapp(item: WhatsAppReminder, now = new Date()): Promise<DeliveryOutcome> {
    if (!this.whatsappPort) return 'WHATSAPP_NOT_CONFIGURED';
    const r = await this.whatsappPort.sendReminder(item.phone, item.variables);
    if (!r.ok) return r.code;
    if (r.id) await this.keep([{ channel: 'whatsapp', providerId: r.id, ref: item.ref ?? null, doctorId: item.doctorId, token: null, sentAt: now }]);
    return 'SENT';
  }

  /** Records what the providers took. The message already went: failing to record it loses only its receipt. */
  private async keep(rows: readonly NewDelivery[]): Promise<void> {
    try {
      await this.deliveries.record(rows);
    } catch (e) {
      log.warn('MESSAGING_DELIVERY_RECORD_FAILED', 'messages sent but not recorded for receipts', { rows: rows.length, error: e instanceof Error ? e.name : 'unknown' });
    }
  }
}
