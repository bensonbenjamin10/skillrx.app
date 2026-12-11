import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { cardReports } from '@skillrx/db/schema/learning';
import { and, count, eq, gte } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StoredCard } from '../domain/model';
import type { CardReports, StoredCardReport } from './card-reports';

type Row = typeof cardReports.$inferSelect;
const toReport = (r: Row): StoredCardReport => ({ id: r.id, doctorId: r.doctorId, cardId: r.cardId, reason: r.reason, createdAt: r.createdAt });

@Injectable()
export class DrizzleCardReports implements CardReports {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async report(card: StoredCard, reason: string | null, now: Date): Promise<{ report: StoredCardReport; created: boolean }> {
    // One statement: the first report of a card stands; two reports at once leave one row.
    const [inserted] = await this.handle.db
      .insert(cardReports)
      .values({ doctorId: card.doctorId, cardId: card.id, topicSlug: card.topicSlug, topicVersion: card.topicVersion, sourceKind: card.sourceKind, sourceId: card.sourceId, reason, createdAt: now })
      .onConflictDoNothing({ target: [cardReports.doctorId, cardReports.cardId] })
      .returning();
    if (inserted) return { report: toReport(inserted), created: true };
    return { report: (await this.find(card.doctorId, card.id))!, created: false };
  }

  async find(doctorId: string, cardId: string): Promise<StoredCardReport | null> {
    const [r] = await this.handle.db
      .select()
      .from(cardReports)
      .where(and(eq(cardReports.doctorId, doctorId), eq(cardReports.cardId, cardId)))
      .limit(1);
    return r ? toReport(r) : null;
  }

  async countSince(doctorId: string, since: Date): Promise<number> {
    const [r] = await this.handle.db
      .select({ n: count() })
      .from(cardReports)
      .where(and(eq(cardReports.doctorId, doctorId), gte(cardReports.createdAt, since)));
    return Number(r?.n ?? 0);
  }
}
