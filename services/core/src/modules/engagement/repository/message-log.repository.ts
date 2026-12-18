import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { reminders } from '@skillrx/db/schema/engagement';
import { and, asc, eq, gte, inArray, isNull, lt, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { MessageCounts, MessageLog, OpenWindow } from './message-log';

const n = (v: unknown): number => Number(v ?? 0);

@Injectable()
export class DrizzleMessageLog implements MessageLog {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async opened(id: string, doctorId: string, now: Date): Promise<boolean> {
    const rows = await this.handle.db
      .update(reminders)
      .set({ openedAt: now })
      .where(and(eq(reminders.id, id), eq(reminders.doctorId, doctorId), inArray(reminders.status, ['sending', 'sent']), isNull(reminders.openedAt)))
      .returning({ id: reminders.id });
    return rows.length > 0;
  }

  async openWindows(since: Date, limit: number): Promise<OpenWindow[]> {
    const rows = await this.handle.db
      .select({ id: reminders.id, doctorId: reminders.doctorId, settledAt: reminders.settledAt })
      .from(reminders)
      .where(and(eq(reminders.status, 'sent'), isNull(reminders.studiedAt), gte(reminders.settledAt, since)))
      .orderBy(asc(reminders.settledAt))
      .limit(limit);
    return rows.map((r) => ({ ...r, settledAt: r.settledAt! }));
  }

  async stampStudied(items: ReadonlyArray<{ id: string; at: Date }>): Promise<void> {
    for (const i of items) await this.handle.db.update(reminders).set({ studiedAt: i.at }).where(and(eq(reminders.id, i.id), isNull(reminders.studiedAt)));
  }

  async counts(from: Date, to: Date, recentFrom: Date): Promise<MessageCounts[]> {
    const rows = await this.handle.db
      .select({
        kind: reminders.kind,
        status: reminders.status,
        code: reminders.code,
        count: sql<number>`count(*)`,
        byPush: sql<number>`count(*) filter (where ${reminders.pushOutcome} = 'SENT')`,
        byWhatsapp: sql<number>`count(*) filter (where ${reminders.whatsappOutcome} = 'SENT')`,
        opened: sql<number>`count(${reminders.openedAt})`,
        studied: sql<number>`count(${reminders.studiedAt})`,
        recent: sql<number>`count(*) filter (where ${reminders.settledAt} >= ${recentFrom.toISOString()}::timestamptz)`,
      })
      .from(reminders)
      .where(and(gte(reminders.settledAt, from), lt(reminders.settledAt, to)))
      .groupBy(reminders.kind, reminders.status, reminders.code);
    return rows.map((r) => ({ ...r, count: n(r.count), byPush: n(r.byPush), byWhatsapp: n(r.byWhatsapp), opened: n(r.opened), studied: n(r.studied), recent: n(r.recent) }));
  }
}
