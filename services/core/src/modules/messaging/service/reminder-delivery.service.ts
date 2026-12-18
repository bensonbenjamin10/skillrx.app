import { Inject, Injectable } from '@nestjs/common';
import { log } from '../../../platform/log';
import { type DeliveryOutcome, pushOutcomeOf } from '../domain/delivery';
import { PUSH_DEVICES, type PushDevices } from '../repository/devices';
import { PUSH, type PushMessage, type PushPort, type PushTicket, WHATSAPP, type WhatsAppPort } from './channels';

/** One doctor's reminder by push: the notification's title and body, the app route a tap opens, and its message id. */
export interface PushReminder {
  doctorId: string;
  title: string;
  body: string;
  url: string;
  /** The message's id (engagement's), carried as `data.m`. */
  ref?: string;
}

/**
 * Delivers what engagement decided to send (messaging delivers; it never decides what or when). Push goes to every
 * device the doctor registered, in one batch for many doctors; a token the push service reports dead is deleted.
 */
@Injectable()
export class ReminderDeliveryService {
  constructor(
    @Inject(PUSH_DEVICES) private readonly devices: PushDevices,
    @Inject(PUSH) private readonly pushPort: PushPort,
    @Inject(WHATSAPP) private readonly whatsappPort: WhatsAppPort | null,
  ) {}

  /** True when WhatsApp reminders can be sent (the adapter is configured). */
  get whatsappReady(): boolean {
    return this.whatsappPort !== null;
  }

  /** Pushes each reminder to all of its doctor's devices. Returns each doctor's outcome. */
  async push(items: readonly PushReminder[]): Promise<Map<string, DeliveryOutcome>> {
    const tokens = await this.devices.tokensOf(items.map((i) => i.doctorId));
    const messages: Array<PushMessage & { doctorId: string }> = [];
    for (const item of items)
      for (const t of tokens.filter((x) => x.doctorId === item.doctorId))
        messages.push({ doctorId: item.doctorId, to: t.token, title: item.title, body: item.body, data: item.ref ? { url: item.url, m: item.ref } : { url: item.url } });
    const tickets = messages.length ? await this.pushPort.send(messages.map(({ doctorId: _d, ...m }) => m)) : [];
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
  async whatsapp(phone: string, variables: Readonly<Record<string, string>>): Promise<DeliveryOutcome> {
    if (!this.whatsappPort) return 'WHATSAPP_NOT_CONFIGURED';
    const r = await this.whatsappPort.sendReminder(phone, variables);
    return r.ok ? 'SENT' : r.code;
  }
}
