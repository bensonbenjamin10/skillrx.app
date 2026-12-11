import { Inject, Injectable } from '@nestjs/common';
import type { RecallRating } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { cardAngles, recallAnswers, recallChecks, recallSessionNotes } from '@skillrx/db/schema/learning';
import { and, count, desc, eq, gte, inArray, notExists } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { RxVerdict } from '../domain/rx';
import type { RecallRx, StoredAngle, StoredCheck } from './recall-rx';

type Row = typeof recallChecks.$inferSelect;
const toCheck = (r: Row): StoredCheck => ({
  ...r,
  verdict: r.verdict as RxVerdict | null,
  suggested: r.suggested as RecallRating | null,
});

@Injectable()
export class DrizzleRecallRx implements RecallRx {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  async checkById(id: string): Promise<StoredCheck | null> {
    const [r] = await this.db.select().from(recallChecks).where(eq(recallChecks.id, id)).limit(1);
    return r ? toCheck(r) : null;
  }

  async saveCheck(c: Omit<StoredCheck, 'createdAt'>): Promise<StoredCheck> {
    const [r] = await this.db.insert(recallChecks).values(c).onConflictDoNothing({ target: recallChecks.id }).returning();
    return r ? toCheck(r) : (await this.checkById(c.id))!;
  }

  async priorMisses(doctorId: string, cardId: string, limit: number): Promise<string[]> {
    const rows = await this.db
      .select({ answer: recallChecks.answer })
      .from(recallChecks)
      .where(
        and(
          eq(recallChecks.doctorId, doctorId),
          eq(recallChecks.cardId, cardId),
          inArray(recallChecks.verdict, ['close', 'notYet']),
          // The doctor's tap overrules Rx: a check they then rated Got it in that session is not a miss.
          notExists(
            this.db
              .select({ one: recallAnswers.id })
              .from(recallAnswers)
              .where(and(eq(recallAnswers.sessionId, recallChecks.sessionId), eq(recallAnswers.cardId, recallChecks.cardId), eq(recallAnswers.rating, 'gotIt'))),
          ),
        ),
      )
      .orderBy(desc(recallChecks.createdAt))
      .limit(limit);
    return rows.map((r) => r.answer);
  }

  async checksSince(doctorId: string, since: Date): Promise<number> {
    const [r] = await this.db.select({ n: count() }).from(recallChecks).where(and(eq(recallChecks.doctorId, doctorId), gte(recallChecks.createdAt, since)));
    return r?.n ?? 0;
  }

  async sessionChecks(doctorId: string, sessionId: string): Promise<StoredCheck[]> {
    const rows = await this.db
      .select()
      .from(recallChecks)
      .where(and(eq(recallChecks.doctorId, doctorId), eq(recallChecks.sessionId, sessionId)))
      .orderBy(recallChecks.createdAt);
    return rows.map(toCheck);
  }

  async angle(cardId: string, topicVersion: number): Promise<StoredAngle | null> {
    const [r] = await this.db
      .select({ cardId: cardAngles.cardId, topicVersion: cardAngles.topicVersion, stem: cardAngles.stem, page: cardAngles.page })
      .from(cardAngles)
      .where(and(eq(cardAngles.cardId, cardId), eq(cardAngles.topicVersion, topicVersion)))
      .limit(1);
    return r ?? null;
  }

  async saveAngle(a: StoredAngle & { doctorId: string; model: string }): Promise<StoredAngle> {
    await this.db.insert(cardAngles).values(a).onConflictDoNothing();
    return (await this.angle(a.cardId, a.topicVersion))!;
  }

  async sessionNote(sessionId: string, slips: string): Promise<string | null> {
    const [r] = await this.db
      .select({ line: recallSessionNotes.line })
      .from(recallSessionNotes)
      .where(and(eq(recallSessionNotes.sessionId, sessionId), eq(recallSessionNotes.slips, slips)))
      .limit(1);
    return r?.line ?? null;
  }

  async saveSessionNote(sessionId: string, slips: string, doctorId: string, line: string): Promise<string> {
    await this.db.insert(recallSessionNotes).values({ sessionId, slips, doctorId, line }).onConflictDoNothing();
    return (await this.sessionNote(sessionId, slips)) ?? line;
  }
}
