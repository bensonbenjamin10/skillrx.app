import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { attempts, completions, positions } from '@skillrx/db/schema/learning';
import { and, asc, eq, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StoredCompletion } from '../domain/model';
import type { Progress } from './progress';

type Row = typeof completions.$inferSelect;
const toCompletion = (r: Row): StoredCompletion => ({ topicSlug: r.topicSlug, topicVersion: r.topicVersion, readingSeconds: r.readingSeconds, completedAt: r.completedAt });

@Injectable()
export class DrizzleProgress implements Progress {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async completion(doctorId: string, topicSlug: string): Promise<StoredCompletion | null> {
    const [r] = await this.handle.db
      .select()
      .from(completions)
      .where(and(eq(completions.doctorId, doctorId), eq(completions.topicSlug, topicSlug)))
      .limit(1);
    return r ? toCompletion(r) : null;
  }

  async complete(doctorId: string, c: StoredCompletion): Promise<StoredCompletion> {
    // The first finish wins: two devices finishing at once, or a retry, keep the first row.
    await this.handle.db
      .insert(completions)
      .values({ doctorId, ...c })
      .onConflictDoNothing({ target: [completions.doctorId, completions.topicSlug] });
    return (await this.completion(doctorId, c.topicSlug))!;
  }

  async completions(doctorId: string): Promise<StoredCompletion[]> {
    const rows = await this.handle.db
      .select()
      .from(completions)
      .where(eq(completions.doctorId, doctorId))
      .orderBy(asc(completions.completedAt), asc(completions.topicSlug));
    return rows.map(toCompletion);
  }

  async activeDates(doctorId: string, tz: string, from: string, to: string): Promise<string[]> {
    const day = (col: typeof attempts.answeredAt | typeof positions.updatedAt | typeof completions.completedAt) =>
      sql<string>`to_char(${col} at time zone ${tz}, 'YYYY-MM-DD')`;
    const rows = await this.handle.db.execute<{ d: string }>(sql`
      select distinct d from (
        select ${day(attempts.answeredAt)} as d from ${attempts} where ${attempts.doctorId} = ${doctorId}
        union all select ${day(positions.updatedAt)} from ${positions} where ${positions.doctorId} = ${doctorId}
        union all select ${day(completions.completedAt)} from ${completions} where ${completions.doctorId} = ${doctorId}
      ) as days where d between ${from} and ${to} order by d`);
    return [...rows].map((r) => r.d);
  }
}
