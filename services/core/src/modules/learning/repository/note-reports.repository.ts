import { Inject, Injectable } from '@nestjs/common';
import type { NoteReportGroup } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { noteReports } from '@skillrx/db/schema/learning';
import { and, count, desc, eq, gte, max, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { REPORT_LOCK } from './card-reports.repository';
import type { NewNoteReport, NoteReportOutcome, NoteReports } from './note-reports';

@Injectable()
export class DrizzleNoteReports implements NoteReports {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  add(r: NewNoteReport, now: Date, limit: { since: Date; max: number }): Promise<NoteReportOutcome> {
    return this.handle.db.transaction(async (tx): Promise<NoteReportOutcome> => {
      // One doctor's reports are written one at a time, under the lock account deletion takes too (eraser.repository).
      await tx.execute(sql`select pg_advisory_xact_lock(${REPORT_LOCK}, hashtext(${r.doctorId}))`);
      const [same] = await tx.select().from(noteReports).where(eq(noteReports.id, r.id)).limit(1);
      if (same) {
        if (same.doctorId !== r.doctorId || same.topicSlug !== r.topicSlug || same.targetId !== r.target.id) return { kind: 'taken' };
        // Sent again after a reply that was lost, perhaps with her words changed since: the last send stands.
        await tx.update(noteReports).set({ what: r.what, words: r.words }).where(eq(noteReports.id, r.id));
        return { kind: 'existing', id: same.id };
      }
      if (r.target.kind === 'question') {
        const [first] = await tx
          .select({ id: noteReports.id })
          .from(noteReports)
          .where(and(eq(noteReports.doctorId, r.doctorId), eq(noteReports.topicSlug, r.topicSlug), eq(noteReports.topicVersion, r.topicVersion), eq(noteReports.kind, 'question'), eq(noteReports.targetId, r.target.id)))
          .limit(1);
        if (first) {
          // Reported on another device: it says "Reported." there with what she just wrote, so that is what is kept.
          await tx.update(noteReports).set({ what: r.what, words: r.words }).where(eq(noteReports.id, first.id));
          return { kind: 'existing', id: first.id };
        }
      }
      const [n] = await tx
        .select({ n: count() })
        .from(noteReports)
        .where(and(eq(noteReports.doctorId, r.doctorId), gte(noteReports.createdAt, limit.since)));
      if (Number(n?.n ?? 0) >= limit.max) return { kind: 'limited' };
      // Another doctor's report of the same id, sent at once, is the one way this finds a row there.
      const [kept] = await tx
        .insert(noteReports)
        .values({ id: r.id, doctorId: r.doctorId, topicSlug: r.topicSlug, topicVersion: r.topicVersion, kind: r.target.kind, targetId: r.target.id, what: r.what, words: r.words, createdAt: now })
        .onConflictDoNothing()
        .returning({ id: noteReports.id });
      return kept ? { kind: 'created', id: kept.id } : { kind: 'taken' };
    });
  }

  async remove(doctorId: string, id: string): Promise<void> {
    await this.handle.db.delete(noteReports).where(and(eq(noteReports.doctorId, doctorId), eq(noteReports.id, id)));
  }

  async questions(doctorId: string, topicSlug: string, topicVersion: number): Promise<string[]> {
    const rows = await this.handle.db
      .select({ id: noteReports.targetId })
      .from(noteReports)
      .where(and(eq(noteReports.doctorId, doctorId), eq(noteReports.topicSlug, topicSlug), eq(noteReports.topicVersion, topicVersion), eq(noteReports.kind, 'question')));
    return rows.map((r) => r.id);
  }

  async groups(limit: number, words: number): Promise<NoteReportGroup[]> {
    const latest = max(noteReports.createdAt);
    const rows = await this.handle.db
      .select({
        topicSlug: noteReports.topicSlug,
        topicVersion: noteReports.topicVersion,
        kind: noteReports.kind,
        targetId: noteReports.targetId,
        reports: count(),
        doctors: sql<number>`count(distinct ${noteReports.doctorId})::int`,
        what: sql<string[]>`array_agg(distinct ${noteReports.what} order by ${noteReports.what})`,
        words: sql<string[]>`coalesce((array_agg(${noteReports.words} order by ${noteReports.createdAt} desc) filter (where ${noteReports.words} is not null)), '{}')`,
        latestAt: latest,
      })
      .from(noteReports)
      .groupBy(noteReports.topicSlug, noteReports.topicVersion, noteReports.kind, noteReports.targetId)
      .orderBy(desc(latest))
      .limit(limit);
    return rows.map((r) => ({
      ...r,
      kind: r.kind as NoteReportGroup['kind'],
      reports: Number(r.reports),
      doctors: Number(r.doctors),
      what: r.what as NoteReportGroup['what'],
      words: [...new Set(r.words)].slice(0, words),
      latestAt: new Date(r.latestAt!).toISOString(),
    }));
  }
}
