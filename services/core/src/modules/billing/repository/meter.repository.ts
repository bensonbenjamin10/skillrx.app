import { Inject, Injectable } from '@nestjs/common';
import type { Db, DbHandle } from '@skillrx/db';
import { meterBeats, meterCredits, meterDays, meterStops } from '@skillrx/db/schema/billing';
import { and, desc, eq, gt, lte, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { BeatDecision, Charge, DayOpening, StoredDay, StoredStop } from '../domain/model';
import type { BeatOutcome, MeterStore } from './meter';
import { LOCKS } from '../../../platform/locks';

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
type Conn = Db | Tx;
/** Advisory-lock namespace for a doctor's meter (identity uses 1001–1003). The eraser takes it too. */
export const METER_LOCK = LOCKS.billingMeter;

const allowanceOf = (c: Conn, dayId: string) =>
  c.select({ total: sql<number>`coalesce(sum(${meterCredits.seconds}), 0)::int` }).from(meterCredits).where(eq(meterCredits.dayId, dayId));

async function currentDay(c: Conn, doctorId: string, now: Date): Promise<StoredDay | null> {
  const [d] = await c
    .select()
    .from(meterDays)
    .where(and(eq(meterDays.doctorId, doctorId), lte(meterDays.startsAt, now), gt(meterDays.endsAt, now)))
    .orderBy(desc(meterDays.startsAt))
    .limit(1);
  if (!d) return null;
  const [a] = await allowanceOf(c, d.id);
  return {
    id: d.id,
    doctorId: d.doctorId,
    localDate: d.localDate,
    timezone: d.timezone,
    startsAt: d.startsAt,
    endsAt: d.endsAt,
    usedSeconds: d.usedSeconds,
    allowanceSeconds: Number(a?.total ?? 0),
    lastBeatAt: d.lastBeatAt,
  };
}

@Injectable()
export class DrizzleMeterStore implements MeterStore {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  current(doctorId: string, now: Date): Promise<StoredDay | null> {
    return currentDay(this.handle.db, doctorId, now);
  }

  async stop(dayId: string, topicSlug: string): Promise<StoredStop | null> {
    const [s] = await this.handle.db
      .select({ topicSlug: meterStops.topicSlug, blockId: meterStops.blockId, blockIndex: meterStops.blockIndex })
      .from(meterStops)
      .where(and(eq(meterStops.dayId, dayId), eq(meterStops.topicSlug, topicSlug)))
      .limit(1);
    return s ?? null;
  }

  charge(
    doctorId: string,
    charge: Charge,
    open: (last: { startsAt: Date; endsAt: Date } | null) => DayOpening,
    decide: (day: StoredDay) => BeatDecision,
    now: Date,
  ): Promise<BeatOutcome> {
    return this.handle.db.transaction(async (tx): Promise<BeatOutcome> => {
      await tx.execute(sql`select pg_advisory_xact_lock(${METER_LOCK}, hashtext(${doctorId}))`);
      const beat = charge.beat;
      if (beat) {
        const [seen] = await tx.select({ doctorId: meterBeats.doctorId }).from(meterBeats).where(eq(meterBeats.id, beat.id)).limit(1);
        if (seen) return { kind: seen.doctorId === doctorId ? 'replayed' : 'foreign' };
      }
      const running = (await currentDay(tx, doctorId, now)) ?? (await this.openDay(tx, doctorId, open));

      const d = decide(running);
      if (beat)
        await tx.insert(meterBeats).values({
          id: beat.id,
          doctorId,
          dayId: running.id,
          topicSlug: charge.topicSlug,
          blockId: beat.blockId,
          claimedSeconds: charge.claimedSeconds,
          countedSeconds: d.counted,
          receivedAt: now,
        });
      if (d.counted > 0)
        await tx
          .update(meterDays)
          .set({ usedSeconds: sql`${meterDays.usedSeconds} + ${d.counted}`, lastBeatAt: d.cursor })
          .where(eq(meterDays.id, running.id));
      if (d.stop)
        await tx
          .insert(meterStops)
          .values({ dayId: running.id, topicSlug: charge.topicSlug, doctorId, blockId: charge.stopAt.blockId, blockIndex: charge.stopAt.blockIndex })
          .onConflictDoNothing();
      return { kind: 'recorded', day: { ...running, usedSeconds: running.usedSeconds + d.counted, lastBeatAt: d.counted > 0 ? d.cursor : running.lastBeatAt } };
    });
  }

  /** Opens the doctor's next day with its free credit (under the doctor's lock, so once). */
  private async openDay(tx: Tx, doctorId: string, open: (last: { startsAt: Date; endsAt: Date } | null) => DayOpening): Promise<StoredDay> {
    const [last] = await tx
      .select({ startsAt: meterDays.startsAt, endsAt: meterDays.endsAt })
      .from(meterDays)
      .where(eq(meterDays.doctorId, doctorId))
      .orderBy(desc(meterDays.endsAt))
      .limit(1);
    const { window, freeSeconds } = open(last ?? null);
    const [d] = await tx
      .insert(meterDays)
      .values({ doctorId, localDate: window.localDate, timezone: window.timezone, startsAt: window.startsAt, endsAt: window.endsAt })
      .returning();
    await tx.insert(meterCredits).values({ dayId: d!.id, doctorId, source: 'free_daily', seconds: freeSeconds });
    return {
      id: d!.id,
      doctorId,
      localDate: d!.localDate,
      timezone: d!.timezone,
      startsAt: d!.startsAt,
      endsAt: d!.endsAt,
      usedSeconds: 0,
      allowanceSeconds: freeSeconds,
      lastBeatAt: null,
    };
  }
}
