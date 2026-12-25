import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { articles, asks, opens, questions, saves } from '@skillrx/db/schema/updates';
import { and, asc, count, desc, eq, inArray, isNotNull, isNull, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { LOCKS } from '../../../platform/locks';
import type { StoredQuestion } from '../domain/model';
import type { AskReserved, QuestionKept, UpdateDoctors } from './doctors';

/** How long an ask may be sent again under its id without counting twice. */
const AGAIN_MS = 2 * 60_000;

type Row = typeof questions.$inferSelect;
type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];
const toQuestion = (r: Row): StoredQuestion => ({
  id: r.id,
  doctorId: r.doctorId,
  articleId: r.articleId,
  words: r.words,
  askedAt: r.askedAt,
  answer: r.answer ? { words: r.answer, by: r.answeredBy!, at: r.answeredAt! } : null,
  byRx: r.byRx,
  closed: r.closedAt !== null,
});

/** No answer yet, not left without one, and about an update doctors can still read: nobody could answer the others, so they hold up nothing. */
const isWaiting = and(
  isNull(questions.answer),
  isNull(questions.closedAt),
  sql`exists (select 1 from ${articles} where ${articles.id} = ${questions.articleId} and ${articles.live} is not null and ${articles.withdrawnAt} is null)`,
);

/** One doctor's writes, one at a time; account deletion takes the same lock (eraser.repository). */
export const lockDoctor = (tx: Tx, doctorId: string) => tx.execute(sql`select pg_advisory_xact_lock(${LOCKS.updatesDoctor}, hashtext(${doctorId}))`);

@Injectable()
export class DrizzleUpdateDoctors implements UpdateDoctors {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async savedIds(doctorId: string): Promise<string[]> {
    const rows = await this.handle.db.select({ id: saves.articleId }).from(saves).where(eq(saves.doctorId, doctorId)).orderBy(desc(saves.savedAt)).limit(200);
    return rows.map((r) => r.id);
  }

  async setSaved(doctorId: string, articleId: string, saved: boolean, now: Date): Promise<void> {
    await this.handle.db.transaction(async (tx) => {
      await lockDoctor(tx, doctorId);
      if (saved) await tx.insert(saves).values({ doctorId, articleId, savedAt: now }).onConflictDoNothing();
      else await tx.delete(saves).where(and(eq(saves.doctorId, doctorId), eq(saves.articleId, articleId)));
    });
  }

  async opened(doctorId: string, articleIds: readonly string[]): Promise<Map<string, number>> {
    if (!articleIds.length) return new Map();
    const rows = await this.handle.db.select({ id: opens.articleId, version: opens.version }).from(opens).where(and(eq(opens.doctorId, doctorId), inArray(opens.articleId, [...articleIds])));
    return new Map(rows.map((r) => [r.id, r.version]));
  }

  async setOpened(doctorId: string, articleId: string, version: number, now: Date): Promise<void> {
    await this.handle.db.transaction(async (tx) => {
      await lockDoctor(tx, doctorId);
      await tx
        .insert(opens)
        .values({ doctorId, articleId, version, at: now })
        .onConflictDoUpdate({ target: [opens.doctorId, opens.articleId], set: { version, at: now }, setWhere: sql`${opens.version} < ${version}` });
    });
  }

  async asked(doctorId: string, day: string): Promise<number> {
    const [n] = await this.handle.db.select({ n: count() }).from(asks).where(and(eq(asks.doctorId, doctorId), eq(asks.day, day)));
    return Number(n?.n ?? 0);
  }

  reserveAsk(a: { id: string; doctorId: string; articleId: string; day: string }, max: number, now: Date): Promise<AskReserved> {
    return this.handle.db.transaction(async (tx): Promise<AskReserved> => {
      await lockDoctor(tx, a.doctorId);
      const [same] = await tx.select({ articleId: asks.articleId, at: asks.at }).from(asks).where(and(eq(asks.id, a.id), eq(asks.doctorId, a.doctorId))).limit(1);
      if (same) return same.articleId === a.articleId && now.getTime() - same.at.getTime() < AGAIN_MS ? 'again' : 'used';
      const [n] = await tx.select({ n: count() }).from(asks).where(and(eq(asks.doctorId, a.doctorId), eq(asks.day, a.day)));
      if (Number(n?.n ?? 0) >= max) return 'limited';
      const kept = await tx.insert(asks).values({ ...a, at: now }).onConflictDoNothing().returning({ id: asks.id });
      return kept.length ? 'counted' : 'used';
    });
  }

  async releaseAsk(doctorId: string, id: string): Promise<void> {
    await this.handle.db.delete(asks).where(and(eq(asks.id, id), eq(asks.doctorId, doctorId)));
  }

  async questions(articleId: string, doctorId: string, max: number): Promise<StoredQuestion[]> {
    // The newest `max`, shown oldest first: a doctor's own waiting question is never the one cut.
    const rows = await this.handle.db
      .select()
      .from(questions)
      .where(and(eq(questions.articleId, articleId), or(isNotNull(questions.answer), eq(questions.doctorId, doctorId))))
      .orderBy(desc(sql`${questions.doctorId} = ${doctorId}`), desc(questions.askedAt))
      .limit(max);
    return rows.map(toQuestion).sort((a, b) => a.askedAt.getTime() - b.askedAt.getTime());
  }

  ask(q: { id: string; doctorId: string; articleId: string; words: string; byRx: boolean }, max: number, now: Date): Promise<QuestionKept> {
    return this.handle.db.transaction(async (tx): Promise<QuestionKept> => {
      await lockDoctor(tx, q.doctorId);
      const [same] = await tx.select().from(questions).where(eq(questions.id, q.id)).limit(1);
      if (same) return same.doctorId === q.doctorId && same.articleId === q.articleId ? { kind: 'kept', question: toQuestion(same) } : { kind: 'taken' };
      const mine = await tx.select().from(questions).where(and(eq(questions.doctorId, q.doctorId), isWaiting));
      const twin = mine.find((m) => m.articleId === q.articleId && m.words.toLowerCase() === q.words.toLowerCase());
      if (twin) return { kind: 'kept', question: toQuestion(twin) };
      if (mine.length >= max) return { kind: 'limited' };
      const [r] = await tx.insert(questions).values({ ...q, askedAt: now }).onConflictDoNothing().returning();
      return r ? { kind: 'kept', question: toQuestion(r) } : { kind: 'taken' };
    });
  }

  async takeBack(doctorId: string, id: string): Promise<void> {
    await this.handle.db.delete(questions).where(and(eq(questions.id, id), eq(questions.doctorId, doctorId)));
  }

  async waiting(max: number): Promise<StoredQuestion[]> {
    return (await this.handle.db.select().from(questions).where(isWaiting).orderBy(asc(questions.askedAt)).limit(max)).map(toQuestion);
  }

  answer(id: string, a: { words: string; by: string; adminId: string }, now: Date): Promise<{ question: StoredQuestion; first: boolean } | null> {
    return this.handle.db.transaction(async (tx) => {
      const [was] = await tx.select({ answer: questions.answer }).from(questions).where(eq(questions.id, id)).for('update').limit(1);
      if (!was) return null;
      // Answered again is a corrected answer: the last one stands.
      const [r] = await tx.update(questions).set({ answer: a.words, answeredBy: a.by, answererId: a.adminId, answeredAt: now, closedAt: null, closerId: null }).where(eq(questions.id, id)).returning();
      return { question: toQuestion(r!), first: was.answer === null };
    });
  }

  async close(id: string, adminId: string, now: Date): Promise<boolean> {
    return (await this.handle.db.update(questions).set({ closedAt: now, closerId: adminId }).where(and(eq(questions.id, id), isNull(questions.answer))).returning({ id: questions.id })).length > 0;
  }

  async takeUntold(now: Date): Promise<StoredQuestion[]> {
    return (await this.handle.db.update(questions).set({ toldAt: now }).where(and(isWaiting, isNull(questions.toldAt))).returning()).map(toQuestion);
  }

  async untell(ids: readonly string[]): Promise<void> {
    if (ids.length) await this.handle.db.update(questions).set({ toldAt: null }).where(inArray(questions.id, [...ids]));
  }
}
