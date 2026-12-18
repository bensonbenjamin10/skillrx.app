import type { ReceiptOutcome } from '../domain/delivery';

export type DeliveryChannel = 'push' | 'whatsapp';

/** A message a provider took: an Expo ticket (one per device) or a Twilio message SID. */
export interface NewDelivery {
  channel: DeliveryChannel;
  providerId: string;
  /** The caller's message id (engagement's), handed back with the outcome. */
  ref: string | null;
  doctorId: string;
  /** The push token of the ticket; null for WhatsApp. */
  token: string | null;
  sentAt: Date;
}

/** A push ticket waiting for its receipt. */
export interface WaitingPush {
  id: string;
  providerId: string;
  token: string | null;
  sentAt: Date;
}

/** A settled message not yet handed back to its caller. */
export interface SettledDelivery {
  id: string;
  channel: DeliveryChannel;
  ref: string;
  /** Null when the message was not a doctor's (none today). */
  doctorId: string | null;
  outcome: ReceiptOutcome;
}

/** Port: what the providers said became of each message (R1-211 part 2). Implemented by deliveries.repository.ts. */
export interface Deliveries {
  /**
   * Records messages the providers took. A provider id already there (a status that came before the record) gets its
   * caller, doctor, token and send time, and keeps its status.
   */
  record(rows: readonly NewDelivery[]): Promise<void>;
  /** Push tickets still waiting for a receipt, sent in [from, to), oldest first, after `after` (a page's last). */
  openPush(from: Date, to: Date, limit: number, after?: WaitingPush): Promise<WaitingPush[]>;
  /** Settles messages still waiting (`accepted`). Returns how many were settled. */
  settle(channel: DeliveryChannel, items: ReadonlyArray<{ providerId: string; outcome: ReceiptOutcome }>, now: Date): Promise<number>;
  /**
   * Keeps a final status for a message not recorded yet (the provider answered before the record was written, or the
   * record failed): a settled row with no caller, filled in by `record`. False when the message is already there.
   */
  keepEarly(channel: DeliveryChannel, providerId: string, outcome: ReceiptOutcome, now: Date): Promise<boolean>;
  /** Messages on `channel` sent before `before` and still waiting: no answer came in time (NO_RECEIPT). */
  expire(channel: DeliveryChannel, before: Date, now: Date): Promise<number>;
  /** Settled messages with a caller's id, not yet handed back, oldest first. */
  unreported(limit: number): Promise<SettledDelivery[]>;
  markReported(ids: readonly string[], now: Date): Promise<void>;
  /** Deletes messages sent before `before`, at most `max` (in batches). */
  prune(before: Date, max: number): Promise<number>;
}
export const DELIVERIES = Symbol('DELIVERIES');
