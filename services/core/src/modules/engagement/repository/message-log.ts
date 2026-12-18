/** One group of messages for the report: a kind, a status and a code, with how many went each way. */
export interface MessageCounts {
  kind: string;
  status: string;
  code: string | null;
  count: number;
  byPush: number;
  byWhatsapp: number;
  /** Of those, the provider said it reached the device (push) or the number (WhatsApp). */
  pushDelivered: number;
  whatsappDelivered: number;
  opened: number;
  studied: number;
  /** Settled less than 6 hours before the report's moment: their "studied" may still be stamped. */
  recent: number;
}

/** A sent message whose 6-hour window is still open and has no study stamped yet. */
export interface OpenWindow {
  id: string;
  doctorId: string;
  settledAt: Date;
}

/** Port: the messages as a log (their ids in links, opens, study, and the report). Implemented by message-log.repository.ts. */
export interface MessageLog {
  /**
   * Marks message `id` opened at `now` the first time its own doctor opens the app from it. Its link is out from the
   * moment it is `sending`, so a quick tap counts too. True when this call marked it; false when it is not hers, was
   * never sent, or was already marked.
   */
  opened(id: string, doctorId: string, now: Date): Promise<boolean>;
  /** Sent messages settled at or after `since` with no study stamped yet, oldest first; at most `limit`. */
  openWindows(since: Date, limit: number): Promise<OpenWindow[]>;
  /** Stamps each message's first study moment seen (only where none is stamped). */
  stampStudied(items: ReadonlyArray<{ id: string; at: Date }>): Promise<void>;
  /**
   * Stamps what a provider said became of a message on one channel: DELIVERED wins over any failure (one of her
   * devices got it); otherwise the first failure heard is kept. Ids that are not messages are ignored.
   */
  stampReceipts(items: ReadonlyArray<{ id: string; channel: 'push' | 'whatsapp'; outcome: string }>): Promise<void>;
  /** The messages settled in `[from, to)`, counted per kind, status and code (`recent`: settled after `recentFrom`). */
  counts(from: Date, to: Date, recentFrom: Date): Promise<MessageCounts[]>;
}
export const MESSAGE_LOG = Symbol('MESSAGE_LOG');
