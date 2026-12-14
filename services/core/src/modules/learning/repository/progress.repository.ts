import { Inject, Injectable } from '@nestjs/common';
import { addDays, readingDate } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { attempts, completions, listenPlaces, positions } from '@skillrx/db/schema/learning';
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

  async complete(doctorId: string, c: StoredCompletion): Promise<{ completion: StoredCompletion; inserted: boolean }> {
    // The first finish wins: two devices finishing at once, or a retry, keep the first row.
    const inserted = await this.handle.db
      .insert(completions)
      .values({ doctorId, ...c })
      .onConflictDoNothing({ target: [completions.doctorId, completions.topicSlug] })
      .returning({ topicSlug: completions.topicSlug });
    return { completion: (await this.completion(doctorId, c.topicSlug))!, inserted: inserted.length > 0 };
  }

  async anyCompletion(doctorId: string): Promise<boolean> {
    const rows = await this.handle.db.select({ slug: completions.topicSlug }).from(completions).where(eq(completions.doctorId, doctorId)).limit(1);
    return rows.length > 0;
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
    // Days are cut in JS, not with SQL `at time zone`, so a zone name the database lacks cannot break Today. Every
    // real UTC offset is a multiple of 15 minutes, so 15-minute buckets give the exact local date. A day either side
    // of the window covers any offset.
    const lo = `${addDays(from, -1)}T00:00:00Z`;
    const hi = `${addDays(to, 2)}T00:00:00Z`;
    type Col = typeof attempts.answeredAt | typeof positions.updatedAt | typeof completions.completedAt | typeof listenPlaces.updatedAt;
    const bucket = (col: Col) => sql`date_bin('15 minutes', ${col}, timestamptz '2000-01-01T00:00:00Z')`;
    const within = (col: Col) =>
      sql`${col} >= ${lo}::timestamptz and ${col} < ${hi}::timestamptz`;
    const rows = await this.handle.db.execute<{ b: string | Date }>(sql`
      select distinct b from (
        select ${bucket(attempts.answeredAt)} as b from ${attempts} where ${attempts.doctorId} = ${doctorId} and ${within(attempts.answeredAt)}
        union all select ${bucket(positions.updatedAt)} from ${positions} where ${positions.doctorId} = ${doctorId} and ${within(positions.updatedAt)}
        union all select ${bucket(completions.completedAt)} from ${completions} where ${completions.doctorId} = ${doctorId} and ${within(completions.completedAt)}
        union all select ${bucket(listenPlaces.updatedAt)} from ${listenPlaces} where ${listenPlaces.doctorId} = ${doctorId} and ${within(listenPlaces.updatedAt)}
      ) as buckets`);
    // Reading days (they turn at 4 am, on a 15-minute boundary in every zone), as the plan and the meter count them.
    const days = new Set([...rows].map((r) => readingDate(new Date(r.b), tz)));
    return [...days].filter((d) => d >= from && d <= to).sort();
  }
}
