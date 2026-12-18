import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { deliveries } from '@skillrx/db/schema/messaging';
import { and, asc, eq, gt, gte, inArray, isNotNull, isNull, lt, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { ReceiptOutcome } from '../domain/delivery';
import type { Deliveries, DeliveryChannel, NewDelivery, SettledDelivery, WaitingPush } from './deliveries';

const WAITING = 'accepted';
const PRUNE_BATCH = 10_000;

@Injectable()
export class DrizzleDeliveries implements Deliveries {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async record(rows: readonly NewDelivery[]): Promise<void> {
    if (!rows.length) return;
    await this.handle.db
      .insert(deliveries)
      .values(rows.map((r) => ({ ...r })))
      .onConflictDoUpdate({
        target: [deliveries.channel, deliveries.providerId],
        set: { ref: sql`excluded.ref`, doctorId: sql`excluded.doctor_id`, token: sql`excluded.token`, sentAt: sql`excluded.sent_at` },
      });
  }

  openPush(from: Date, to: Date, limit: number, after?: WaitingPush): Promise<WaitingPush[]> {
    const past = after ? or(gt(deliveries.sentAt, after.sentAt), and(eq(deliveries.sentAt, after.sentAt), gt(deliveries.id, after.id))) : undefined;
    return this.handle.db
      .select({ id: deliveries.id, providerId: deliveries.providerId, token: deliveries.token, sentAt: deliveries.sentAt })
      .from(deliveries)
      .where(and(eq(deliveries.channel, 'push'), eq(deliveries.status, WAITING), gte(deliveries.sentAt, from), lt(deliveries.sentAt, to), past))
      .orderBy(asc(deliveries.sentAt), asc(deliveries.id))
      .limit(limit);
  }

  async settle(channel: DeliveryChannel, items: ReadonlyArray<{ providerId: string; outcome: ReceiptOutcome }>, now: Date): Promise<number> {
    const byOutcome = new Map<ReceiptOutcome, string[]>();
    for (const i of items) byOutcome.set(i.outcome, [...(byOutcome.get(i.outcome) ?? []), i.providerId]);
    let settled = 0;
    for (const [outcome, ids] of byOutcome) {
      const done = await this.handle.db
        .update(deliveries)
        .set({ status: outcome, finalAt: now })
        .where(and(eq(deliveries.channel, channel), inArray(deliveries.providerId, ids), eq(deliveries.status, WAITING)))
        .returning({ id: deliveries.id });
      settled += done.length;
    }
    return settled;
  }

  async keepEarly(channel: DeliveryChannel, providerId: string, outcome: ReceiptOutcome, now: Date): Promise<boolean> {
    const kept = await this.handle.db
      .insert(deliveries)
      .values({ channel, providerId, sentAt: now, status: outcome, finalAt: now })
      .onConflictDoNothing({ target: [deliveries.channel, deliveries.providerId] })
      .returning({ id: deliveries.id });
    return kept.length > 0;
  }

  async expire(channel: DeliveryChannel, before: Date, now: Date): Promise<number> {
    const done = await this.handle.db
      .update(deliveries)
      .set({ status: 'NO_RECEIPT', finalAt: now })
      .where(and(eq(deliveries.channel, channel), eq(deliveries.status, WAITING), lt(deliveries.sentAt, before)))
      .returning({ id: deliveries.id });
    return done.length;
  }

  async unreported(limit: number): Promise<SettledDelivery[]> {
    const rows = await this.handle.db
      .select({ id: deliveries.id, channel: deliveries.channel, ref: deliveries.ref, doctorId: deliveries.doctorId, outcome: deliveries.status })
      .from(deliveries)
      .where(and(isNull(deliveries.reportedAt), isNotNull(deliveries.finalAt), isNotNull(deliveries.ref)))
      .orderBy(asc(deliveries.finalAt))
      .limit(limit);
    return rows.map((r) => ({ id: r.id, channel: r.channel as DeliveryChannel, ref: r.ref!, doctorId: r.doctorId, outcome: r.outcome as ReceiptOutcome }));
  }

  async markReported(ids: readonly string[], now: Date): Promise<void> {
    if (!ids.length) return;
    await this.handle.db.update(deliveries).set({ reportedAt: now }).where(inArray(deliveries.id, [...ids]));
  }

  async prune(before: Date, max: number): Promise<number> {
    let gone = 0;
    while (gone < max) {
      const batch = this.handle.db.select({ id: deliveries.id }).from(deliveries).where(lt(deliveries.sentAt, before)).limit(Math.min(PRUNE_BATCH, max - gone));
      const n = (await this.handle.db.delete(deliveries).where(inArray(deliveries.id, batch)).returning({ id: deliveries.id })).length;
      gone += n;
      if (n === 0) break;
    }
    return gone;
  }
}
