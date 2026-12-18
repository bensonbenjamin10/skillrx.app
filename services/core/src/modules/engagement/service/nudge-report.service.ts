import { Inject, Injectable } from '@nestjs/common';
import type { NudgeReport } from '@skillrx/contracts';
import { reportOf, STUDIED_WITHIN_MS } from '../domain/report';
import { MESSAGE_LOG, type MessageLog } from '../repository/message-log';

const DAY_MS = 86_400_000;

/**
 * The nudge counts per kind for an admin (R1-211, "How we know it works"): sent, by channel, opened from the message,
 * studied within 6 hours (stamped by the tick while each message's window was open), and what was skipped and why.
 * Counted in the database over the whole window. Read through the admin connector's `nudge_report`.
 */
@Injectable()
export class NudgeReportService {
  constructor(@Inject(MESSAGE_LOG) private readonly messages: MessageLog) {}

  async report(days: number, now = new Date()): Promise<NudgeReport> {
    const from = new Date(now.getTime() - days * DAY_MS);
    const groups = await this.messages.counts(from, now, new Date(now.getTime() - STUDIED_WITHIN_MS));
    return { from: from.toISOString(), to: now.toISOString(), days, kinds: reportOf(groups) };
  }
}
