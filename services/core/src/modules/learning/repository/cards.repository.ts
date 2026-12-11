import { Inject, Injectable } from '@nestjs/common';
import type { OptionKey, RecallChannel, RecallRating, Span } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { cards, recallAnswers, recallSessions } from '@skillrx/db/schema/learning';
import { and, asc, count, eq, inArray, lte, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { NewCard, StoredCard, StoredRecallAnswer, StoredSession } from '../domain/model';
import { pendingTurns } from '../domain/recall';
import type { Cards, Decide, RateInput, RateResult } from './cards';

type CardRow = typeof cards.$inferSelect;
type AnswerRow = typeof recallAnswers.$inferSelect;
type Db = DbHandle['db'];
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

/** Kind, option and rating were checked by the service (and by check constraints) before they were written. */
const toCard = (r: CardRow): StoredCard => ({
  id: r.id,
  doctorId: r.doctorId,
  topicSlug: r.topicSlug,
  topicVersion: r.topicVersion,
  sourceKind: r.sourceKind as StoredCard['sourceKind'],
  sourceId: r.sourceId,
  priority: r.priority,
  front: r.front as Span[],
  back: r.back as Span[],
  picked: r.picked as OptionKey | null,
  sure: r.sure,
  step: r.step,
  dueOn: r.dueOn,
  createdAt: r.createdAt,
});
const toAnswer = (r: AnswerRow): StoredRecallAnswer => ({
  id: r.id,
  doctorId: r.doctorId,
  sessionId: r.sessionId,
  cardId: r.cardId,
  rating: r.rating as RecallRating,
  channel: r.channel as RecallChannel,
  dueOn: r.dueOn,
  again: r.again,
  answeredAt: r.answeredAt,
});
const toSession = (r: typeof recallSessions.$inferSelect): StoredSession => ({ id: r.id, doctorId: r.doctorId, localDate: r.localDate, queue: r.queue });

const ratedIn = async (db: Db | Tx, sessionId: string): Promise<Map<string, number>> => {
  const rows = await db.select({ cardId: recallAnswers.cardId, n: count() }).from(recallAnswers).where(eq(recallAnswers.sessionId, sessionId)).groupBy(recallAnswers.cardId);
  return new Map(rows.map((r) => [r.cardId, Number(r.n)]));
};

@Injectable()
export class DrizzleCards implements Cards {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async make(c: NewCard): Promise<void> {
    // One statement: insert, or on the same source take the stronger reason only (a lower priority).
    await this.handle.db
      .insert(cards)
      .values(c)
      .onConflictDoUpdate({
        target: [cards.doctorId, cards.topicSlug, cards.sourceKind, cards.sourceId],
        set: {
          priority: sql`excluded.priority`,
          front: sql`excluded.front`,
          back: sql`excluded.back`,
          picked: sql`excluded.picked`,
          sure: sql`excluded.sure`,
          topicVersion: sql`excluded.topic_version`,
          step: 0,
          dueOn: sql`least(${cards.dueOn}, excluded.due_on)`,
          updatedAt: sql`now()`,
        },
        setWhere: sql`excluded.priority < ${cards.priority}`,
      });
  }

  async due(doctorId: string, date: string, limit: number): Promise<StoredCard[]> {
    const rows = await this.handle.db
      .select()
      .from(cards)
      .where(and(eq(cards.doctorId, doctorId), lte(cards.dueOn, date)))
      .orderBy(asc(cards.priority), asc(cards.dueOn), asc(cards.createdAt), asc(cards.id))
      .limit(limit);
    return rows.map(toCard);
  }

  async byIds(doctorId: string, ids: readonly string[]): Promise<StoredCard[]> {
    if (!ids.length) return [];
    const rows = await this.handle.db.select().from(cards).where(and(eq(cards.doctorId, doctorId), inArray(cards.id, [...ids])));
    return rows.map(toCard);
  }

  async count(doctorId: string, date: string): Promise<{ total: number; due: number }> {
    const [r] = await this.handle.db
      .select({ total: count(), due: sql<number>`count(*) filter (where ${cards.dueOn} <= ${date})` })
      .from(cards)
      .where(eq(cards.doctorId, doctorId));
    return { total: Number(r?.total ?? 0), due: Number(r?.due ?? 0) };
  }

  async session(doctorId: string, date: string): Promise<StoredSession | null> {
    const [r] = await this.handle.db
      .select()
      .from(recallSessions)
      .where(and(eq(recallSessions.doctorId, doctorId), eq(recallSessions.localDate, date)))
      .limit(1);
    return r ? toSession(r) : null;
  }

  async sessionById(doctorId: string, id: string): Promise<StoredSession | null> {
    const [r] = await this.handle.db
      .select()
      .from(recallSessions)
      .where(and(eq(recallSessions.id, id), eq(recallSessions.doctorId, doctorId)))
      .limit(1);
    return r ? toSession(r) : null;
  }

  async openSession(doctorId: string, date: string, queue: readonly string[]): Promise<StoredSession> {
    const [r] = await this.handle.db.insert(recallSessions).values({ doctorId, localDate: date, queue: [...queue] }).onConflictDoNothing().returning();
    return r ? toSession(r) : (await this.session(doctorId, date))!;
  }

  rated(sessionId: string): Promise<Map<string, number>> {
    return ratedIn(this.handle.db, sessionId);
  }

  async answerById(id: string): Promise<StoredRecallAnswer | null> {
    const [r] = await this.handle.db.select().from(recallAnswers).where(eq(recallAnswers.id, id)).limit(1);
    return r ? toAnswer(r) : null;
  }

  rate(i: RateInput, decide: Decide): Promise<RateResult> {
    return this.handle.db.transaction(async (tx): Promise<RateResult> => {
      const [s] = await tx
        .select()
        .from(recallSessions)
        .where(and(eq(recallSessions.id, i.sessionId), eq(recallSessions.doctorId, i.doctorId)))
        .for('update');
      if (!s) return { kind: 'noSession' };
      // Under the lock, a second send of the same answer finds the first.
      const [prior] = await tx.select().from(recallAnswers).where(eq(recallAnswers.id, i.answerId)).limit(1);
      if (prior) return { kind: 'replay', answer: toAnswer(prior) };
      const [c] = await tx.select().from(cards).where(and(eq(cards.id, i.cardId), eq(cards.doctorId, i.doctorId))).limit(1);
      if (!c) return { kind: 'noCard' };
      const session = toSession(s);
      const pending = pendingTurns(session.queue, await ratedIn(tx, session.id));
      if (!pending.includes(c.id)) return { kind: 'notWaiting' };
      const next = decide(toCard(c), session, session.queue.filter((id) => id === c.id).length);
      const [a] = await tx
        .insert(recallAnswers)
        .values({ id: i.answerId, doctorId: i.doctorId, sessionId: session.id, cardId: c.id, rating: i.rating, channel: i.channel, dueOn: next.dueOn, again: next.again, answeredAt: i.now })
        .onConflictDoNothing()
        .returning();
      if (!a) {
        // The same id was used in another session at the same moment: hand back that record.
        const [other] = await tx.select().from(recallAnswers).where(eq(recallAnswers.id, i.answerId)).limit(1);
        return { kind: 'replay', answer: toAnswer(other!) };
      }
      await tx
        .update(cards)
        .set({ step: next.step, dueOn: next.dueOn, reviews: sql`${cards.reviews} + 1`, lastRating: i.rating, updatedAt: i.now })
        .where(eq(cards.id, c.id));
      const queue = next.again ? [...session.queue, c.id] : session.queue;
      if (next.again) await tx.update(recallSessions).set({ queue }).where(eq(recallSessions.id, session.id));
      // This turn is now rated; what is left is the pending list less this turn, plus the card again when it comes back.
      return { kind: 'rated', answer: toAnswer(a), remaining: pending.length - 1 + (next.again ? 1 : 0) };
    });
  }
}
