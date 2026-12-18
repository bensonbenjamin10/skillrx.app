import { Inject, Injectable } from '@nestjs/common';
import type { NudgeReport } from '@skillrx/contracts';
import { StudyActivityService } from '../../learning';
import { reportOf, STUDIED_WITHIN_MS } from '../domain/report';
import { MESSAGE_LOG, type MessageLog } from '../repository/message-log';

const DAY_MS = 86_400_000;
/** At most this many messages are read for one report (an admin's read, not a job). */
export const REPORT_LIMIT = 20_000;

/**
 * The nudge counts per kind for an admin (R1-211, "How we know it works"): sent, by channel, opened from the message,
 * studied within 6 hours, and what was skipped and why. Read through the admin connector's `nudge_report`.
 */
@Injectable()
export class NudgeReportService {
  constructor(
    @Inject(MESSAGE_LOG) private readonly messages: MessageLog,
    @Inject(StudyActivityService) private readonly activity: StudyActivityService,
  ) {}

  async report(days: number, now = new Date()): Promise<NudgeReport> {
    const from = new Date(now.getTime() - days * DAY_MS);
    const rows = await this.messages.settledBetween(from, now, REPORT_LIMIT + 1);
    const messages = rows.slice(0, REPORT_LIMIT);
    const sent = messages.filter((m) => m.status === 'sent');
    const spans = sent.length
      ? await this.activity.activeSpans(
          sent.map((m) => m.doctorId),
          new Date(sent[0]!.settledAt.getTime() - 15 * 60_000),
          new Date(sent.at(-1)!.settledAt.getTime() + STUDIED_WITHIN_MS),
        )
      : new Map<string, Date[]>();
    return { from: from.toISOString(), to: now.toISOString(), days, kinds: reportOf(messages, spans, now), truncated: rows.length > REPORT_LIMIT };
  }
}
