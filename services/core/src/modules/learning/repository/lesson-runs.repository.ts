import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { lessonRuns } from '@skillrx/db/schema/learning';
import { and, eq, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StoredLessonRun } from '../domain/model';
import type { LessonRuns } from './lesson-runs';

type Row = typeof lessonRuns.$inferSelect;
const toRun = (r: Row): StoredLessonRun => ({
  blockId: r.blockId,
  topicVersion: r.topicVersion,
  stepIds: r.stepIds,
  stepId: r.stepId,
  outcomes: r.outcomes,
  finishedAt: r.finishedAt,
  at: r.at,
});

@Injectable()
export class DrizzleLessonRuns implements LessonRuns {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async list(doctorId: string, topicSlug: string): Promise<StoredLessonRun[]> {
    const rows = await this.handle.db
      .select()
      .from(lessonRuns)
      .where(and(eq(lessonRuns.doctorId, doctorId), eq(lessonRuns.topicSlug, topicSlug)));
    return rows.map(toRun);
  }

  async save(doctorId: string, topicSlug: string, r: StoredLessonRun, now: Date): Promise<StoredLessonRun> {
    // One statement, as for positions: insert, or overwrite only when this save is newer, so two devices cannot
    // interleave and a slow request from an old device changes nothing.
    const values = {
      topicVersion: r.topicVersion,
      stepIds: r.stepIds,
      stepId: r.stepId,
      outcomes: r.outcomes,
      finishedAt: r.finishedAt,
      at: r.at,
      updatedAt: now,
    };
    const [saved] = await this.handle.db
      .insert(lessonRuns)
      .values({ doctorId, topicSlug, blockId: r.blockId, ...values })
      .onConflictDoUpdate({
        target: [lessonRuns.doctorId, lessonRuns.topicSlug, lessonRuns.blockId],
        set: values,
        setWhere: sql`${lessonRuns.at} < excluded.at`,
      })
      .returning();
    if (saved) return toRun(saved);
    const [stored] = await this.handle.db
      .select()
      .from(lessonRuns)
      .where(and(eq(lessonRuns.doctorId, doctorId), eq(lessonRuns.topicSlug, topicSlug), eq(lessonRuns.blockId, r.blockId)))
      .limit(1);
    return toRun(stored!);
  }
}
