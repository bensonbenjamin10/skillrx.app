import { Inject, Injectable } from '@nestjs/common';
import type { CardReportGroup } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { cardReports } from '@skillrx/db/schema/learning';
import { and, count, desc, eq, gte, max, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StoredCard } from '../domain/model';
import type { CardReports, ReportedAs, ReportOutcome, StoredCardReport } from './card-reports';
import { LOCKS } from '../../../platform/locks';

type Row = typeof cardReports.$inferSelect;
const toReport = (r: Row): StoredCardReport => ({ id: r.id, doctorId: r.doctorId, cardId: r.cardId, reason: r.reason, createdAt: r.createdAt });

/** Advisory lock namespace for one doctor's card reports (the daily limit). */
export const REPORT_LOCK = LOCKS.learningReports;

@Injectable()
export class DrizzleCardReports implements CardReports {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  report(card: StoredCard, as: ReportedAs, reason: string | null, now: Date, limit: { since: Date; max: number }): Promise<ReportOutcome> {
    return this.handle.db.transaction(async (tx): Promise<ReportOutcome> => {
      // One doctor's reports are checked and written one at a time: the limit holds for reports sent at once.
      await tx.execute(sql`select pg_advisory_xact_lock(${REPORT_LOCK}, hashtext(${card.doctorId}))`);
      const mine = and(eq(cardReports.doctorId, card.doctorId), eq(cardReports.cardId, card.id), eq(cardReports.topicVersion, as.topicVersion));
      const [first] = await tx.select().from(cardReports).where(mine).limit(1);
      if (first) return { kind: 'existing', report: toReport(first) };
      const [n] = await tx
        .select({ n: count() })
        .from(cardReports)
        .where(and(eq(cardReports.doctorId, card.doctorId), gte(cardReports.createdAt, limit.since)));
      if (Number(n?.n ?? 0) >= limit.max) return { kind: 'limited' };
      const [inserted] = await tx
        .insert(cardReports)
        .values({ doctorId: card.doctorId, cardId: card.id, topicSlug: card.topicSlug, topicVersion: as.topicVersion, shown: as.shown, sourceKind: card.sourceKind, sourceId: card.sourceId, reason, createdAt: now })
        .returning();
      return { kind: 'created', report: toReport(inserted!) };
    });
  }

  async groups(limit: number, reasons: number): Promise<CardReportGroup[]> {
    const latest = max(cardReports.createdAt);
    const rows = await this.handle.db
      .select({
        topicSlug: cardReports.topicSlug,
        topicVersion: cardReports.topicVersion,
        sourceKind: cardReports.sourceKind,
        sourceId: cardReports.sourceId,
        reports: count(),
        doctors: sql<number>`count(distinct ${cardReports.doctorId})::int`,
        shown: sql<string[]>`array_agg(distinct ${cardReports.shown} order by ${cardReports.shown})`,
        reasons: sql<string[]>`coalesce((array_agg(${cardReports.reason} order by ${cardReports.createdAt} desc) filter (where ${cardReports.reason} is not null)), '{}')`,
        latestAt: latest,
      })
      .from(cardReports)
      .groupBy(cardReports.topicSlug, cardReports.topicVersion, cardReports.sourceKind, cardReports.sourceId)
      .orderBy(desc(latest))
      .limit(limit);
    return rows.map((r) => ({
      topicSlug: r.topicSlug,
      topicVersion: r.topicVersion,
      sourceKind: r.sourceKind as CardReportGroup['sourceKind'],
      sourceId: r.sourceId,
      reports: Number(r.reports),
      doctors: Number(r.doctors),
      shown: r.shown as CardReportGroup['shown'],
      reasons: [...new Set(r.reasons)].slice(0, reasons),
      latestAt: new Date(r.latestAt!).toISOString(),
    }));
  }
}
