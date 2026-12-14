import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { adMeasurementChanges, codeChecks, codeSends, doctors } from '@skillrx/db/schema/identity';
import { and, desc, eq, gt, gte, lt, ne, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { AdChange } from '../domain/ad-measurement';
import type { CheckCounts, Counted, SendCounts } from '../domain/policy';
import { ReservationBusy, type Accounts, type CheckOutcomeRow, type CheckReservation, type DoctorRow, type Reservation } from './accounts';
import { LOCKS } from '../../../platform/locks';

const MIN = 60_000;
/** Advisory-lock namespaces (first key of the two-key form), so each purpose has its own key space. */
const LOCK_NS = { sendPhone: LOCKS.identitySendPhone, sendIp: LOCKS.identitySendIp, checkPhone: LOCKS.identityCheckPhone, checkIp: LOCKS.identityCheckIp } as const;
const row = { id: doctors.id, phoneE164: doctors.phoneE164, displayName: doctors.displayName, credentials: doctors.credentials, termsVersion: doctors.termsVersion, adMeasurement: doctors.adMeasurement };

@Injectable()
export class DrizzleAccounts implements Accounts {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async signIn(phone: string, termsVersion: string, now: Date, ad: { ifNew: AdChange; turnOff: AdChange | null }): Promise<DoctorRow & { isNew: boolean }> {
    return this.handle.db.transaction(async (tx) => {
      // One statement, so two first sign-ins racing on one phone still make one doctor. xmax = 0 means inserted.
      // The choice is set only on insert: signing in again never turns it on (ADR-0023).
      const [r] = await tx
        .insert(doctors)
        .values({ phoneE164: phone, termsVersion, termsAcceptedAt: now, adMeasurement: ad.ifNew.allowed })
        .onConflictDoUpdate({ target: doctors.phoneE164, set: { termsVersion, termsAcceptedAt: now } })
        .returning({ ...row, isNew: sql<boolean>`(xmax = 0)` });
      const doctor = r!;
      if (doctor.isNew) await tx.insert(adMeasurementChanges).values({ doctorId: doctor.id, ...ad.ifNew });
      else if (ad.turnOff) {
        // The doctor's row is locked by the statement above, so the history's order is the order of the changes.
        const off = await tx.update(doctors).set({ adMeasurement: false }).where(and(eq(doctors.id, doctor.id), eq(doctors.adMeasurement, true))).returning({ id: doctors.id });
        if (off.length) await tx.insert(adMeasurementChanges).values({ doctorId: doctor.id, ...ad.turnOff });
        return { ...doctor, adMeasurement: false };
      }
      return doctor;
    });
  }

  async setAdMeasurement(id: string, change: AdChange): Promise<{ doctor: DoctorRow; changed: boolean } | null> {
    return this.handle.db.transaction(async (tx) => {
      // Locks the doctor's row first, then writes only a real change: the same value twice adds no row.
      const [before] = await tx.select(row).from(doctors).where(eq(doctors.id, id)).limit(1).for('update');
      if (!before) return null;
      if (before.adMeasurement === change.allowed) return { doctor: before, changed: false };
      await tx.update(doctors).set({ adMeasurement: change.allowed }).where(eq(doctors.id, id));
      await tx.insert(adMeasurementChanges).values({ doctorId: id, ...change });
      return { doctor: { ...before, adMeasurement: change.allowed }, changed: true };
    });
  }

  async findById(id: string): Promise<DoctorRow | null> {
    const [r] = await this.handle.db.select(row).from(doctors).where(eq(doctors.id, id)).limit(1);
    return r ?? null;
  }

  async findByPhone(phoneE164: string): Promise<DoctorRow | null> {
    const [r] = await this.handle.db.select(row).from(doctors).where(eq(doctors.phoneE164, phoneE164)).limit(1);
    return r ?? null;
  }

  async setDisplayName(id: string, displayName: string): Promise<DoctorRow | null> {
    const [r] = await this.handle.db.update(doctors).set({ displayName }).where(eq(doctors.id, id)).returning(row);
    return r ?? null;
  }

  async setCredentials(id: string, credentials: string | null): Promise<DoctorRow | null> {
    const [r] = await this.handle.db.update(doctors).set({ credentials }).where(eq(doctors.id, id)).returning(row);
    return r ?? null;
  }

  async reserveSend(
    phone: string,
    ipKey: string,
    channel: string,
    now: Date,
    decide: (c: SendCounts) => string | null,
  ): Promise<Reservation> {
    return busyOnLockTimeout(() => this.handle.db.transaction(async (tx) => {
      // Always phone, then IP: one order, so two reservations cannot deadlock. Held until commit.
      // A burst for one phone or IP must not park the whole pool on one lock: give up after 2 s.
      await tx.execute(sql`set local lock_timeout = '2s'`);
      await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_NS.sendPhone}, hashtext(${phone}))`);
      await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_NS.sendIp}, hashtext(${ipKey}))`);
      const t = now.getTime();
      const since = (ms: number) => new Date(t - ms);
      const n = sql<number>`count(*)::int`;
      const mine = and(eq(codeSends.phoneE164, phone), eq(codeSends.ip, ipKey));
      // One connection inside a transaction: the counts run in turn.
      const [a] = await tx.select({ n }).from(codeSends).where(and(eq(codeSends.phoneE164, phone), gte(codeSends.createdAt, since(10 * MIN))));
      const [b] = await tx.select({ n }).from(codeSends).where(and(eq(codeSends.phoneE164, phone), gte(codeSends.createdAt, since(24 * 60 * MIN))));
      const [s10] = await tx.select({ n }).from(codeSends).where(and(mine, gte(codeSends.createdAt, since(10 * MIN))));
      const [sDay] = await tx.select({ n }).from(codeSends).where(and(mine, gte(codeSends.createdAt, since(24 * 60 * MIN))));
      const [c] = await tx.select({ n }).from(codeSends).where(and(eq(codeSends.ip, ipKey), gte(codeSends.createdAt, since(60 * MIN))));
      const refusal = decide({ phone10Min: a?.n ?? 0, phoneDay: b?.n ?? 0, source10Min: s10?.n ?? 0, sourceDay: sDay?.n ?? 0, ipHour: c?.n ?? 0 });
      if (refusal) return { ok: false as const, refusal };
      const [r] = await tx.insert(codeSends).values({ phoneE164: phone, ip: ipKey, channel, createdAt: now }).returning({ id: codeSends.id });
      return { ok: true as const, id: r!.id };
    }));
  }

  async releaseSend(id: string): Promise<void> {
    await this.handle.db.delete(codeSends).where(eq(codeSends.id, id));
  }

  async reserveCheck<R>(
    phone: string,
    ipKey: string,
    now: Date,
    windowStart: Date,
    decide: (c: CheckCounts) => R | null,
  ): Promise<CheckReservation<R>> {
    // A sign-in settles every code sent before it (terms_accepted_at is set at each one).
    const signedIn = this.handle.db.select({ at: doctors.termsAcceptedAt }).from(doctors).where(eq(doctors.phoneE164, phone));
    // No code pending: refused before any lock or row, so junk checks for a phone cost nothing and count nothing.
    const [sent] = await this.handle.db
      .select({ at: codeSends.createdAt })
      .from(codeSends)
      .where(and(eq(codeSends.phoneE164, phone), gte(codeSends.createdAt, windowStart), sql`${codeSends.createdAt} > coalesce((${signedIn}), '-infinity'::timestamptz)`))
      .orderBy(desc(codeSends.createdAt))
      .limit(1);
    if (!sent) return { ok: false as const, noCode: true as const };
    return busyOnLockTimeout(() => this.handle.db.transaction(async (tx) => {
      await tx.execute(sql`set local lock_timeout = '2s'`);
      await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_NS.checkPhone}, hashtext(${phone}))`);
      await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_NS.checkIp}, hashtext(${ipKey}))`);
      const agg = { n: sql<number>`count(*)::int`, oldest: sql<Date | string | null>`min(${codeChecks.createdAt})` };
      // A source's tries: the code's window, since the latest sign-in (a new send does not reset them).
      const tries = and(
        eq(codeChecks.phoneE164, phone),
        ne(codeChecks.outcome, 'approved'),
        gte(codeChecks.createdAt, windowStart),
        sql`${codeChecks.createdAt} > coalesce((${signedIn}), '-infinity'::timestamptz)`,
      );
      // The phone's tries: since its latest send (read again under the lock), so a fresh code gives fresh tries.
      const latestSend = tx.select({ at: sql`max(${codeSends.createdAt})` }).from(codeSends).where(eq(codeSends.phoneE164, phone));
      const sinceSend = sql`${codeChecks.createdAt} >= coalesce((${latestSend}), '-infinity'::timestamptz)`;
      const [p] = await tx.select(agg).from(codeChecks).where(and(tries, sinceSend));
      const [s] = await tx.select(agg).from(codeChecks).where(and(tries, eq(codeChecks.ip, ipKey)));
      const [i] = await tx.select(agg).from(codeChecks).where(and(eq(codeChecks.ip, ipKey), gt(codeChecks.createdAt, new Date(now.getTime() - 60 * MIN))));
      const counts: CheckCounts = { phone: counted(p), source: counted(s), ipHour: counted(i) };
      const refusal = decide(counts);
      if (refusal !== null) return { ok: false as const, refusal };
      const [r] = await tx.insert(codeChecks).values({ phoneE164: phone, ip: ipKey, createdAt: now }).returning({ id: codeChecks.id });
      return { ok: true as const, id: r!.id, counts };
    }));
  }

  async settleCheck(id: string, outcome: CheckOutcomeRow): Promise<void> {
    await this.handle.db.update(codeChecks).set({ outcome }).where(eq(codeChecks.id, id));
  }

  async releaseCheck(id: string): Promise<void> {
    await this.handle.db.delete(codeChecks).where(eq(codeChecks.id, id));
  }

  async purgeCodeLog(before: Date): Promise<number> {
    const sends = await this.handle.db.delete(codeSends).where(lt(codeSends.createdAt, before)).returning({ id: codeSends.id });
    const checks = await this.handle.db.delete(codeChecks).where(lt(codeChecks.createdAt, before)).returning({ id: codeChecks.id });
    return sends.length + checks.length;
  }

  async lastUnusedChannel(phone: string, since: Date): Promise<string | null> {
    // A send before the doctor's latest sign-in (terms_accepted_at is set at each one) was used, so it worked.
    const signedIn = this.handle.db.select({ at: doctors.termsAcceptedAt }).from(doctors).where(eq(doctors.phoneE164, phone));
    const [r] = await this.handle.db
      .select({ channel: codeSends.channel })
      .from(codeSends)
      .where(
        and(
          eq(codeSends.phoneE164, phone),
          gte(codeSends.createdAt, since),
          sql`${codeSends.createdAt} > coalesce((${signedIn}), '-infinity'::timestamptz)`,
        ),
      )
      .orderBy(desc(codeSends.createdAt))
      .limit(1);
    return r?.channel ?? null;
  }
}

/** A count and its oldest timestamp, as the driver returns them (the aggregate's timestamp can arrive as text). */
function counted(r: { n: number; oldest: Date | string | null } | undefined): Counted {
  const o = r?.oldest;
  return { n: r?.n ?? 0, oldest: o ? new Date(o) : null };
}

/** Postgres `lock_not_available` (55P03): `lock_timeout` passed while waiting for an advisory lock. */
const isLockTimeout = (e: unknown): boolean => {
  for (let c: unknown = e; c && typeof c === 'object'; c = (c as { cause?: unknown }).cause) if ((c as { code?: unknown }).code === '55P03') return true;
  return false;
};

/** Runs a reservation, turning a lock timeout into `ReservationBusy` (the service's RATE_LIMITED). */
async function busyOnLockTimeout<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    if (isLockTimeout(e)) throw new ReservationBusy();
    throw e;
  }
}
