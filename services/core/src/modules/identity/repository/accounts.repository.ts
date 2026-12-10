import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { codeSends, doctors } from '@skillrx/db/schema/identity';
import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { SendCounts } from '../domain/policy';
import type { Accounts, DoctorRow, Reservation } from './accounts';

const MIN = 60_000;
/** Advisory-lock namespaces (first key of the two-key form), so each purpose has its own key space. */
const LOCK_NS = { sendPhone: 1001, sendIp: 1002 } as const;
const row = { id: doctors.id, phoneE164: doctors.phoneE164, displayName: doctors.displayName, credentials: doctors.credentials, termsVersion: doctors.termsVersion };

@Injectable()
export class DrizzleAccounts implements Accounts {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async signIn(phone: string, termsVersion: string, now: Date): Promise<DoctorRow & { isNew: boolean }> {
    // One statement, so two first sign-ins racing on one phone still make one doctor. xmax = 0 means inserted.
    const [r] = await this.handle.db
      .insert(doctors)
      .values({ phoneE164: phone, termsVersion, termsAcceptedAt: now })
      .onConflictDoUpdate({ target: doctors.phoneE164, set: { termsVersion, termsAcceptedAt: now } })
      .returning({ ...row, isNew: sql<boolean>`(xmax = 0)` });
    return r!;
  }

  async findById(id: string): Promise<DoctorRow | null> {
    const [r] = await this.handle.db.select(row).from(doctors).where(eq(doctors.id, id)).limit(1);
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
    return this.handle.db.transaction(async (tx) => {
      // Always phone, then IP: one order, so two reservations cannot deadlock. Held until commit.
      // A burst for one phone or IP must not park the whole pool on one lock: give up after 2 s.
      await tx.execute(sql`set local lock_timeout = '2s'`);
      await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_NS.sendPhone}, hashtext(${phone}))`);
      await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_NS.sendIp}, hashtext(${ipKey}))`);
      const t = now.getTime();
      const since = (ms: number) => new Date(t - ms);
      const n = sql<number>`count(*)::int`;
      // One connection inside a transaction: the three counts run in turn.
      const [a] = await tx.select({ n }).from(codeSends).where(and(eq(codeSends.phoneE164, phone), gte(codeSends.createdAt, since(10 * MIN))));
      const [b] = await tx.select({ n }).from(codeSends).where(and(eq(codeSends.phoneE164, phone), gte(codeSends.createdAt, since(24 * 60 * MIN))));
      const [c] = await tx.select({ n }).from(codeSends).where(and(eq(codeSends.ip, ipKey), gte(codeSends.createdAt, since(60 * MIN))));
      const refusal = decide({ phone10Min: a?.n ?? 0, phoneDay: b?.n ?? 0, ipHour: c?.n ?? 0 });
      if (refusal) return { ok: false as const, refusal };
      const [r] = await tx.insert(codeSends).values({ phoneE164: phone, ip: ipKey, channel, createdAt: now }).returning({ id: codeSends.id });
      return { ok: true as const, id: r!.id };
    });
  }

  async releaseSend(id: string): Promise<void> {
    await this.handle.db.delete(codeSends).where(eq(codeSends.id, id));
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
