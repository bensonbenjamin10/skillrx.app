import { Inject, Injectable } from '@nestjs/common';
import type { OptionKey, RecallChannel, RecallRating, Span } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { cardReports, cards, recallAnswers, recallChecks, recallSessions } from '@skillrx/db/schema/learning';
import { and, asc, count, eq, inArray, isNull, lt, lte, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { NewCard, StoredCard, StoredRecallAnswer, StoredSession } from '../domain/model';
import { PRIORITY } from '../domain/cards';
import { pendingTurns } from '../domain/recall';
import type { Cards, Decide, DueQuery, RateInput, RateResult, UndoResult } from './cards';

type CardRow = typeof cards.$inferSelect;
/** The note's own cards' priority (domain/cards.ts PRIORITY.note); question cards rank above it. */
const PRIORITY_NOTE = PRIORITY.note;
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
  correctOption: r.correctOption as OptionKey | null,
  optionKeys: (r.optionKeys as OptionKey[] | null) ?? null,
  pickedText: (r.pickedText as Span[] | null) ?? null,
  blockType: r.blockType,
  step: r.step,
  dueOn: r.dueOn,
  suspendedAt: r.suspendedAt,
  retiredAt: r.retiredAt,
  createdAt: r.createdAt,
  seq: r.seq,
  reviews: r.reviews,
});
/** A card that may be asked: not set aside by the doctor, not retired by the server. */
const askable = and(isNull(cards.suspendedAt), isNull(cards.retiredAt));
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
          correctOption: sql`excluded.correct_option`,
          optionKeys: sql`excluded.option_keys`,
          pickedText: sql`excluded.picked_text`,
          retiredAt: null,
          topicVersion: sql`excluded.topic_version`,
          step: 0,
          dueOn: sql`least(${cards.dueOn}, excluded.due_on)`,
          updatedAt: sql`now()`,
        },
        setWhere: sql`excluded.priority < ${cards.priority}`,
      });
  }

  async saveConcept(c: NewCard, tries = 2): Promise<{ id: string; created: boolean }> {
    const db = this.handle.db;
    const mine = and(eq(cards.doctorId, c.doctorId), eq(cards.sourceKind, 'concept'), eq(cards.sourceId, c.sourceId));
    // Insert, doing nothing on the concept's unique key (a second save, or two at once); then take the current home.
    const [made] = await db.insert(cards).values(c).onConflictDoNothing().returning({ id: cards.id });
    if (made) return { id: made.id, created: true };
    const [kept] = await db
      .update(cards)
      .set({ topicSlug: c.topicSlug, topicVersion: c.topicVersion, front: c.front, back: c.back, updatedAt: sql`now()` })
      .where(mine)
      .returning({ id: cards.id });
    // Undone between the two statements: save it again (once more at most).
    if (!kept) {
      if (tries > 1) return this.saveConcept(c, tries - 1);
      throw new Error('a concept card neither inserted nor found');
    }
    return { id: kept.id, created: false };
  }

  undoConcept(doctorId: string, id: string): Promise<UndoResult> {
    return this.handle.db.transaction(async (tx): Promise<UndoResult> => {
      // The rating path takes the same row lock (`rate`), so no rating lands between these checks and the delete.
      const [c] = await tx.select().from(cards).where(and(eq(cards.id, id), eq(cards.doctorId, doctorId))).for('update');
      if (!c) return 'notFound';
      if (c.sourceKind !== 'concept') return 'notConcept';
      if (c.reviews > 0 || c.lastRating !== null) return 'used';
      const one = { one: sql<number>`1` };
      const [rated] = await tx.select(one).from(recallAnswers).where(eq(recallAnswers.cardId, id)).limit(1);
      const [reported] = await tx.select(one).from(cardReports).where(eq(cardReports.cardId, id)).limit(1);
      const [checked] = await tx.select(one).from(recallChecks).where(eq(recallChecks.cardId, id)).limit(1);
      const [queued] = await tx
        .select(one)
        .from(recallSessions)
        .where(and(eq(recallSessions.doctorId, doctorId), sql`${recallSessions.queue} @> ${JSON.stringify([id])}::jsonb`))
        .limit(1);
      if (rated || reported || checked || queued) return 'used';
      await tx.delete(cards).where(eq(cards.id, id));
      return 'undone';
    });
  }

  async conceptsCarded(doctorId: string, slugs: readonly string[]): Promise<Map<string, string>> {
    if (!slugs.length) return new Map();
    const rows = await this.handle.db
      .select({ s: cards.sourceId, topic: cards.topicSlug })
      .from(cards)
      .where(and(eq(cards.doctorId, doctorId), eq(cards.sourceKind, 'concept'), inArray(cards.sourceId, [...slugs]), isNull(cards.retiredAt)));
    return new Map(rows.map((r) => [r.s, r.topic] as const));
  }

  async due(q: DueQuery): Promise<StoredCard[]> {
    if (!q.slugs.length) return [];
    const rows = await this.handle.db
      .select()
      .from(cards)
      .where(
        and(
          eq(cards.doctorId, q.doctorId),
          lte(cards.dueOn, q.date),
          askable,
          inArray(cards.topicSlug, [...q.slugs]),
          q.notes ? eq(cards.priority, PRIORITY_NOTE) : lt(cards.priority, PRIORITY_NOTE),
        ),
      )
      .orderBy(asc(cards.priority), asc(cards.dueOn), asc(cards.seq))
      .limit(q.limit);
    return rows.map(toCard);
  }

  async slugs(doctorId: string): Promise<string[]> {
    const rows = await this.handle.db.selectDistinct({ s: cards.topicSlug }).from(cards).where(and(eq(cards.doctorId, doctorId), isNull(cards.retiredAt)));
    return rows.map((r) => r.s);
  }

  async byIds(doctorId: string, ids: readonly string[]): Promise<StoredCard[]> {
    if (!ids.length) return [];
    const rows = await this.handle.db.select().from(cards).where(and(eq(cards.doctorId, doctorId), inArray(cards.id, [...ids])));
    return rows.map(toCard);
  }

  async count(doctorId: string, date: string, slugs: readonly string[]): Promise<{ total: number; due: number }> {
    const live = slugs.length ? inArray(cards.topicSlug, [...slugs]) : sql`false`;
    const [r] = await this.handle.db
      .select({ total: count(), due: sql<number>`count(*) filter (where ${and(lte(cards.dueOn, date), askable, live)})` })
      .from(cards)
      .where(and(eq(cards.doctorId, doctorId), isNull(cards.retiredAt)));
    return { total: Number(r?.total ?? 0), due: Number(r?.due ?? 0) };
  }

  async retire(id: string, now: Date): Promise<void> {
    await this.handle.db.update(cards).set({ retiredAt: now, updatedAt: now }).where(and(eq(cards.id, id), isNull(cards.retiredAt)));
  }

  async suspend(doctorId: string, id: string, suspended: boolean, now: Date): Promise<StoredCard | null> {
    const [r] = await this.handle.db
      .update(cards)
      .set({ suspendedAt: suspended ? sql`coalesce(${cards.suspendedAt}, ${now.toISOString()}::timestamptz)` : null, updatedAt: now })
      .where(and(eq(cards.id, id), eq(cards.doctorId, doctorId)))
      .returning();
    return r ? toCard(r) : null;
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

  async ratings(sessionId: string): Promise<Array<{ answerId: string; cardId: string; rating: RecallRating }>> {
    const rows = await this.handle.db
      .select({ answerId: recallAnswers.id, cardId: recallAnswers.cardId, rating: recallAnswers.rating })
      .from(recallAnswers)
      .where(eq(recallAnswers.sessionId, sessionId))
      .orderBy(asc(recallAnswers.answeredAt), asc(recallAnswers.id));
    return rows.map((r) => ({ ...r, rating: r.rating as RecallRating }));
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
      // The card's row lock too: a rating in another session (a late one) cannot reschedule it at the same moment.
      const [c] = await tx.select().from(cards).where(and(eq(cards.id, i.cardId), eq(cards.doctorId, i.doctorId))).for('update');
      if (!c) return { kind: 'noCard' };
      if (c.suspendedAt || c.retiredAt) return { kind: 'heldBack' };
      const session = toSession(s);
      const pending = pendingTurns(session.queue, await ratedIn(tx, session.id));
      if (!pending.includes(c.id)) return { kind: 'notWaiting' };
      if (session.localDate !== i.today && (await this.ratedOrWaitingToday(tx, i, c.id))) return { kind: 'stale', card: toCard(c), pending };
      const next = decide(toCard(c), session, session.queue.filter((id) => id === c.id).length);
      const [a] = await tx
        .insert(recallAnswers)
        .values({ id: i.answerId, doctorId: i.doctorId, sessionId: session.id, cardId: c.id, rating: i.rating, channel: i.channel, dueOn: next.dueOn, again: next.again, ratedOn: i.today, answeredAt: i.now })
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
      const left = [...pending];
      left.splice(left.indexOf(c.id), 1);
      return { kind: 'rated', answer: toAnswer(a), pending: next.again ? [...left, c.id] : left };
    });
  }

  /** A late rating's card was already rated on the doctor's reading day today, or waits in today's session. */
  private async ratedOrWaitingToday(tx: Tx, i: RateInput, cardId: string): Promise<boolean> {
    const [done] = await tx.select({ id: recallAnswers.id }).from(recallAnswers).where(and(eq(recallAnswers.cardId, cardId), eq(recallAnswers.ratedOn, i.today))).limit(1);
    if (done) return true;
    const [t] = await tx
      .select({ queue: recallSessions.queue })
      .from(recallSessions)
      .where(and(eq(recallSessions.doctorId, i.doctorId), eq(recallSessions.localDate, i.today)))
      .limit(1);
    return !!t?.queue.includes(cardId);
  }
}
