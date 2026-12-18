import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { reminders } from '@skillrx/db/schema/engagement';
import { and, asc, eq, gte, isNotNull, isNull, lt } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { LoggedMessage, MessageLog } from './message-log';

@Injectable()
export class DrizzleMessageLog implements MessageLog {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async opened(id: string, doctorId: string, now: Date): Promise<boolean> {
    const rows = await this.handle.db
      .update(reminders)
      .set({ openedAt: now })
      .where(and(eq(reminders.id, id), eq(reminders.doctorId, doctorId), eq(reminders.status, 'sent'), isNull(reminders.openedAt)))
      .returning({ id: reminders.id });
    return rows.length > 0;
  }

  async settledBetween(from: Date, to: Date, limit: number): Promise<LoggedMessage[]> {
    const rows = await this.handle.db
      .select({
        id: reminders.id,
        doctorId: reminders.doctorId,
        kind: reminders.kind,
        status: reminders.status,
        code: reminders.code,
        pushOutcome: reminders.pushOutcome,
        whatsappOutcome: reminders.whatsappOutcome,
        settledAt: reminders.settledAt,
        openedAt: reminders.openedAt,
      })
      .from(reminders)
      .where(and(isNotNull(reminders.settledAt), gte(reminders.settledAt, from), lt(reminders.settledAt, to)))
      .orderBy(asc(reminders.settledAt))
      .limit(limit);
    return rows.map((r) => ({ ...r, settledAt: r.settledAt! }));
  }
}
