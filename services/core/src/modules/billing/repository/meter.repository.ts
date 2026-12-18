import { Inject, Injectable } from '@nestjs/common';
import type { Db, DbHandle } from '@skillrx/db';
import { meterBeats, meterCredits, meterDays, meterListenSpans, meterStops } from '@skillrx/db/schema/billing';
import { and, asc, count, desc, eq, gt, inArray, lt, lte, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { countSpan, SPANS_PER_DAY } from '../domain/listened';
import { remaining } from '../domain/meter';
import type { BeatDecision, Charge, DayOpening, PreparedSpan, SpanResult, StoredDay, StoredStop } from '../domain/model';
import type { BeatOutcome, ListenedOutcome, MeterStore } from './meter';
import { MAX_LISTEN_SPAN_SECONDS } from '@skillrx/contracts';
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

/** Thrown inside the spans transaction so it rolls back: a span id was kept by another doctor meanwhile. */
class SpanIdTaken extends Error {}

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
          mode: beat.mode,
          claimedSeconds: charge.claimedSeconds ?? 0,
          countedSeconds: d.counted,
          countedFrom: d.counted > 0 ? new Date(d.cursor.getTime() - d.counted * 1000) : null,
          receivedAt: now,
        });
      // The cursor moves whenever it moves forward, also when nothing counted: a session's first save marks its start (R1-181).
      const moved = d.cursor > (running.lastBeatAt ?? running.startsAt);
      if (d.counted > 0 || moved)
        await tx
          .update(meterDays)
          .set({ usedSeconds: sql`${meterDays.usedSeconds} + ${d.counted}`, lastBeatAt: sql`greatest(${meterDays.lastBeatAt}, ${d.cursor.toISOString()}::timestamptz)` })
          .where(eq(meterDays.id, running.id));
      if (d.stop)
        await tx
          .insert(meterStops)
          .values({ dayId: running.id, topicSlug: charge.topicSlug, doctorId, blockId: charge.stopAt.blockId, blockIndex: charge.stopAt.blockIndex })
          .onConflictDoNothing();
      return { kind: 'recorded', day: { ...running, usedSeconds: running.usedSeconds + d.counted, lastBeatAt: moved ? d.cursor : running.lastBeatAt } };
    });
  }

  async listened(
    doctorId: string,
    spans: readonly PreparedSpan[],
    dayFor: (t: Date, prev: { startsAt: Date; endsAt: Date } | null, next: { startsAt: Date } | null) => DayOpening | null,
    now: Date,
  ): Promise<ListenedOutcome> {
    try {
      return await this.spans(doctorId, spans, dayFor, now);
    } catch (e) {
      if (e instanceof SpanIdTaken) return { kind: 'foreign' };
      throw e;
    }
  }

  private spans(
    doctorId: string,
    spans: readonly PreparedSpan[],
    dayFor: (t: Date, prev: { startsAt: Date; endsAt: Date } | null, next: { startsAt: Date } | null) => DayOpening | null,
    now: Date,
  ): Promise<ListenedOutcome> {
    return this.handle.db.transaction(async (tx): Promise<ListenedOutcome> => {
      await tx.execute(sql`select pg_advisory_xact_lock(${METER_LOCK}, hashtext(${doctorId}))`);
      const ids = spans.map((s) => s.id);
      const seen = ids.length
        ? await tx.select({ id: meterListenSpans.id, doctorId: meterListenSpans.doctorId, counted: meterListenSpans.countedSeconds }).from(meterListenSpans).where(inArray(meterListenSpans.id, ids))
        : [];
      if (seen.some((r) => r.doctorId !== doctorId)) return { kind: 'foreign' };
      const kept = new Map(seen.map((r) => [r.id, r.counted]));
      const results: SpanResult[] = [];
      let crossedToday = false;
      for (const span of [...spans].sort((a, b) => a.start.getTime() - b.start.getTime())) {
        const done = (r: Omit<SpanResult, 'spanId'>) => results.push({ spanId: span.id, ...r });
        if (kept.has(span.id)) {
          done({ outcome: 'replayed', countedSeconds: kept.get(span.id)!, reason: null });
          continue;
        }
        const day = (await currentDay(tx, doctorId, span.start)) ?? (await this.backDay(tx, doctorId, span.start, dayFor));
        if (!day) {
          done({ outcome: 'dropped', countedSeconds: 0, reason: 'no_day' });
          continue;
        }
        const [n] = await tx.select({ n: count() }).from(meterListenSpans).where(eq(meterListenSpans.dayId, day.id));
        if (Number(n?.n ?? 0) >= SPANS_PER_DAY) {
          done({ outcome: 'dropped', countedSeconds: 0, reason: 'too_many' });
          continue;
        }
        const end = new Date(span.start.getTime() + span.seconds * 1000);
        // Another span, or a beat (review M1), can cover this one only if it started at most a span's length before it.
        const since = new Date(span.start.getTime() - MAX_LISTEN_SPAN_SECONDS * 1000);
        const spansNear = await tx
          .select({ start: meterListenSpans.startedAt, seconds: meterListenSpans.seconds })
          .from(meterListenSpans)
          .where(and(eq(meterListenSpans.doctorId, doctorId), gt(meterListenSpans.startedAt, since), lt(meterListenSpans.startedAt, end)));
        // Beats keep where their counted time began; position-save charges keep no interval (they are not stored).
        const beatsNear = await tx
          .select({ start: meterBeats.countedFrom, seconds: meterBeats.countedSeconds })
          .from(meterBeats)
          .where(and(eq(meterBeats.doctorId, doctorId), gt(meterBeats.countedSeconds, 0), gt(meterBeats.countedFrom, since), lt(meterBeats.countedFrom, end)));
        const others = [...spansNear, ...beatsNear].flatMap((o) => (o.start ? [{ start: o.start, end: new Date(o.start.getTime() + o.seconds * 1000) }] : []));
        const left = remaining(day);
        const c = countSpan({ start: span.start, end }, span.seconds, others, left);
        const inserted = await tx.insert(meterListenSpans).values({
          id: span.id,
          doctorId,
          dayId: day.id,
          topicSlug: span.topicSlug,
          blockId: span.blockId,
          startedAt: span.start,
          seconds: span.seconds,
          countedSeconds: c.counted,
          receivedAt: now,
        }).onConflictDoNothing().returning({ id: meterListenSpans.id });
        // Another doctor kept the same id meanwhile (they hold their own lock, review L3): undo this request, 409.
        if (!inserted.length) throw new SpanIdTaken();
        if (c.counted > 0) {
          // The cursor moves to the span's end, so a beat right after it does not count the same minutes again.
          await tx
            .update(meterDays)
            .set({ usedSeconds: sql`${meterDays.usedSeconds} + ${c.counted}`, lastBeatAt: sql`greatest(${meterDays.lastBeatAt}, ${end.toISOString()}::timestamptz)` })
            .where(eq(meterDays.id, day.id));
          const today = day.startsAt <= now && now < day.endsAt;
          if (today && left - c.counted === 0) {
            crossedToday = true;
            await tx
              .insert(meterStops)
              .values({ dayId: day.id, topicSlug: span.topicSlug, doctorId, blockId: span.stopAt.blockId, blockIndex: span.stopAt.blockIndex })
              .onConflictDoNothing();
          }
        }
        done({ outcome: 'counted', countedSeconds: c.counted, reason: c.reason });
      }
      const order = new Map(ids.map((id, i) => [id, i]));
      return { kind: 'done', results: results.sort((a, b) => order.get(a.spanId)! - order.get(b.spanId)!), crossedToday };
    });
  }

  /** A day for a span from a gap between stored days (domain/day.ts `dayContaining`), opened with its free credit. */
  private async backDay(
    tx: Tx,
    doctorId: string,
    t: Date,
    dayFor: (t: Date, prev: { startsAt: Date; endsAt: Date } | null, next: { startsAt: Date } | null) => DayOpening | null,
  ): Promise<StoredDay | null> {
    const [prev] = await tx
      .select({ startsAt: meterDays.startsAt, endsAt: meterDays.endsAt })
      .from(meterDays)
      .where(and(eq(meterDays.doctorId, doctorId), lte(meterDays.endsAt, t)))
      .orderBy(desc(meterDays.endsAt))
      .limit(1);
    const [next] = await tx
      .select({ startsAt: meterDays.startsAt })
      .from(meterDays)
      .where(and(eq(meterDays.doctorId, doctorId), gt(meterDays.startsAt, t)))
      .orderBy(asc(meterDays.startsAt))
      .limit(1);
    const opening = dayFor(t, prev ?? null, next ?? null);
    return opening ? this.insertDay(tx, doctorId, opening) : null;
  }

  /** Opens the doctor's next day with its free credit (under the doctor's lock, so once). */
  private async openDay(tx: Tx, doctorId: string, open: (last: { startsAt: Date; endsAt: Date } | null) => DayOpening): Promise<StoredDay> {
    const [last] = await tx
      .select({ startsAt: meterDays.startsAt, endsAt: meterDays.endsAt })
      .from(meterDays)
      .where(eq(meterDays.doctorId, doctorId))
      .orderBy(desc(meterDays.endsAt))
      .limit(1);
    return this.insertDay(tx, doctorId, open(last ?? null));
  }

  private async insertDay(tx: Tx, doctorId: string, { window, freeSeconds }: DayOpening): Promise<StoredDay> {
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
