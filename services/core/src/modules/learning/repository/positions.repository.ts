import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { positions } from '@skillrx/db/schema/learning';
import { and, eq, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StoredPosition } from '../domain/model';
import type { Positions } from './positions';

type Row = typeof positions.$inferSelect;
const toPosition = (r: Row): StoredPosition => ({
  blockId: r.blockId,
  topicVersion: r.topicVersion,
  at: r.at,
  furthestBlockId: r.furthestBlockId,
  furthestAt: r.furthestAt,
});

@Injectable()
export class DrizzlePositions implements Positions {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async find(doctorId: string, topicSlug: string): Promise<StoredPosition | null> {
    const [r] = await this.handle.db
      .select()
      .from(positions)
      .where(and(eq(positions.doctorId, doctorId), eq(positions.topicSlug, topicSlug)))
      .limit(1);
    return r ? toPosition(r) : null;
  }

  places(doctorId: string): Promise<Array<{ topicSlug: string; blockId: string; at: Date }>> {
    return this.handle.db.select({ topicSlug: positions.topicSlug, blockId: positions.blockId, at: positions.at }).from(positions).where(eq(positions.doctorId, doctorId));
  }

  async save(doctorId: string, topicSlug: string, p: StoredPosition, now: Date): Promise<StoredPosition> {
    // One statement: insert, or overwrite only when this save is newer. Two devices saving at once cannot interleave,
    // and an older save (a slow request from the phone after the tablet moved on) changes nothing.
    const [saved] = await this.handle.db
      .insert(positions)
      .values({ doctorId, topicSlug, blockId: p.blockId, topicVersion: p.topicVersion, at: p.at, updatedAt: now })
      .onConflictDoUpdate({
        target: [positions.doctorId, positions.topicSlug],
        set: { blockId: p.blockId, topicVersion: p.topicVersion, at: p.at, updatedAt: now },
        setWhere: sql`${positions.at} < excluded.at`,
      })
      .returning();
    if (saved) return toPosition(saved);
    return (await this.find(doctorId, topicSlug))!;
  }

  async reach(doctorId: string, topicSlug: string, furthestBlockId: string, furthestAt: Date): Promise<void> {
    await this.handle.db
      .update(positions)
      .set({ furthestBlockId, furthestAt })
      // Two saves racing from the same reach: the one whose clock moved further wins, so reach never moves back.
      .where(and(eq(positions.doctorId, doctorId), eq(positions.topicSlug, topicSlug), sql`(${positions.furthestAt} is null or ${positions.furthestAt} < ${furthestAt.toISOString()}::timestamptz)`));
  }
}
