import { Inject, Injectable } from '@nestjs/common';
import type { AnswerSource, AttemptPhase, Confidence, OptionKey } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { attempts } from '@skillrx/db/schema/learning';
import { and, asc, count, eq, gte, inArray, isNull, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { CountedAnswer, CountedCheck, NewAttempt, StoredAttempt } from '../domain/model';
import type { PickTally } from '../domain/others';
import type { Attempts } from './attempts';

type Row = typeof attempts.$inferSelect;
/** Phase, confidence, source and option were checked by the service (and by check constraints) before they were written. */
const toAttempt = (r: Row): StoredAttempt => ({
  id: r.id,
  doctorId: r.doctorId,
  topicSlug: r.topicSlug,
  topicVersion: r.topicVersion,
  questionId: r.questionId,
  phase: r.phase as AttemptPhase,
  chosen: r.chosen as OptionKey,
  confidence: r.confidence as Confidence,
  source: r.source as AnswerSource,
  correct: r.correct,
  correctOption: r.correctOption as OptionKey | null,
  counted: r.counted,
  answeredAt: r.answeredAt,
});

@Injectable()
export class DrizzleAttempts implements Attempts {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async byId(id: string): Promise<StoredAttempt | null> {
    const [r] = await this.handle.db.select().from(attempts).where(eq(attempts.id, id)).limit(1);
    return r ? toAttempt(r) : null;
  }

  async record(a: NewAttempt): Promise<StoredAttempt> {
    const db = this.handle.db;
    const byId = () => this.byId(a.id);
    const insert = async (counted: boolean) => {
      // Do nothing on any unique conflict: the id (a retry) or, for a counted row, the one counted answer per question
      // and phase, whatever the version (another answer already counts).
      const [r] = await db.insert(attempts).values({ ...a, counted }).onConflictDoNothing().returning();
      return r ? toAttempt(r) : null;
    };
    // Each step is one atomic statement; a race between two answers ends with one counted and one practice row, and a
    // race between two sends of the same answer ends with one row that both get back.
    return (await byId()) ?? (await insert(true)) ?? (await byId()) ?? (await insert(false)) ?? (await byId())!;
  }

  async counted(doctorId: string, topicSlug: string): Promise<StoredAttempt[]> {
    const rows = await this.handle.db
      .select()
      .from(attempts)
      .where(and(eq(attempts.doctorId, doctorId), eq(attempts.topicSlug, topicSlug), eq(attempts.counted, true)))
      .orderBy(asc(attempts.answeredAt), asc(attempts.createdAt));
    return rows.map(toAttempt);
  }

  countedChecks(doctorId: string): Promise<CountedCheck[]> {
    return this.handle.db
      .select({ topicSlug: attempts.topicSlug, questionId: attempts.questionId, correct: attempts.correct, correctOption: attempts.correctOption })
      .from(attempts)
      .where(and(eq(attempts.doctorId, doctorId), eq(attempts.counted, true), eq(attempts.phase, 'note'))) as Promise<CountedCheck[]>;
  }

  async missedTopics(doctorId: string): Promise<string[]> {
    const rows = await this.handle.db
      .selectDistinct({ topicSlug: attempts.topicSlug })
      .from(attempts)
      .where(and(eq(attempts.doctorId, doctorId), eq(attempts.counted, true), eq(attempts.correct, false)));
    return rows.map((r) => r.topicSlug);
  }

  async countedIn(doctorId: string, topicSlugs: readonly string[]): Promise<CountedAnswer[]> {
    if (!topicSlugs.length) return [];
    const rows = await this.handle.db
      .select({ topicSlug: attempts.topicSlug, questionId: attempts.questionId, phase: attempts.phase, correct: attempts.correct, correctOption: attempts.correctOption, answeredAt: attempts.answeredAt })
      .from(attempts)
      .where(and(eq(attempts.doctorId, doctorId), eq(attempts.counted, true), inArray(attempts.topicSlug, [...topicSlugs])))
      .orderBy(asc(attempts.answeredAt), asc(attempts.createdAt));
    return rows.map((r) => ({ ...r, phase: r.phase as AttemptPhase, correctOption: r.correctOption as OptionKey | null }));
  }

  async hasCounted(doctorId: string, topicSlug: string, questionId: string, phase: AttemptPhase): Promise<boolean> {
    const [r] = await this.handle.db
      .select({ id: attempts.id })
      .from(attempts)
      .where(and(eq(attempts.doctorId, doctorId), eq(attempts.topicSlug, topicSlug), eq(attempts.questionId, questionId), eq(attempts.phase, phase), eq(attempts.counted, true)))
      .limit(1);
    return !!r;
  }

  async practiceSince(doctorId: string, since: Date): Promise<number> {
    const [r] = await this.handle.db
      .select({ n: count() })
      .from(attempts)
      .where(and(eq(attempts.doctorId, doctorId), eq(attempts.counted, false), gte(attempts.createdAt, since)));
    return Number(r?.n ?? 0);
  }

  async misses(doctorId: string, topicSlug: string): Promise<Record<string, number>> {
    const rows = await this.handle.db
      .select({ questionId: attempts.questionId, n: count() })
      .from(attempts)
      .where(and(eq(attempts.doctorId, doctorId), eq(attempts.topicSlug, topicSlug), eq(attempts.correct, false)))
      .groupBy(attempts.questionId);
    return Object.fromEntries(rows.map((r) => [r.questionId, Number(r.n)]));
  }

  async picks(topicSlug: string, questions: readonly { id: string; correct: OptionKey }[], year: number | null): Promise<PickTally[]> {
    if (!questions.length) return [];
    const db = this.handle.db;
    const first = db
      .selectDistinctOn([attempts.questionId, attempts.doctorId], { questionId: attempts.questionId, chosen: attempts.chosen, residencyYear: attempts.residencyYear })
      .from(attempts)
      .where(and(eq(attempts.topicSlug, topicSlug), eq(attempts.counted, true), or(...questions.map((q) => and(eq(attempts.questionId, q.id), or(isNull(attempts.correctOption), eq(attempts.correctOption, q.correct)))))))
      .orderBy(attempts.questionId, attempts.doctorId, asc(attempts.answeredAt), asc(attempts.createdAt))
      .as('first');
    const rows = await db
      .select({ questionId: first.questionId, chosen: first.chosen, all: count(), year: sql<number>`count(*) filter (where ${first.residencyYear} = ${year}::int)::int` })
      .from(first)
      .groupBy(first.questionId, first.chosen);
    return rows.map((r) => ({ questionId: r.questionId, chosen: r.chosen as OptionKey, all: Number(r.all), year: Number(r.year) }));
  }
}
