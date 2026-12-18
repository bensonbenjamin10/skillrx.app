/** A nudge message as the report reads it: one row of the reminder log that reached a channel or was skipped. */
export interface LoggedMessage {
  id: string;
  doctorId: string;
  kind: string;
  status: string;
  code: string | null;
  pushOutcome: string | null;
  whatsappOutcome: string | null;
  settledAt: Date;
  openedAt: Date | null;
}

/** Port: the messages as a log (their ids in links, opens, and the report). Implemented by message-log.repository.ts. */
export interface MessageLog {
  /**
   * Marks message `id` opened at `now` the first time its own doctor opens the app from it. True when this call
   * marked it; false when it is not hers, was never sent, or was already marked.
   */
  opened(id: string, doctorId: string, now: Date): Promise<boolean>;
  /** Every message settled in `[from, to)`, oldest first; at most `limit`. */
  settledBetween(from: Date, to: Date, limit: number): Promise<LoggedMessage[]>;
}
export const MESSAGE_LOG = Symbol('MESSAGE_LOG');
