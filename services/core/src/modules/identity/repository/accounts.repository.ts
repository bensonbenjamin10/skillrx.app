import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { codeSends, doctors } from '@skillrx/db/schema/identity';
import { and, eq, gte, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { SendCounts } from '../domain/policy';
import type { Accounts, DoctorRow } from './accounts';

const MIN = 60_000;
const row = { id: doctors.id, phoneE164: doctors.phoneE164, displayName: doctors.displayName, termsVersion: doctors.termsVersion };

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

  async recordSend(phone: string, ip: string, channel: string, now: Date): Promise<void> {
    await this.handle.db.insert(codeSends).values({ phoneE164: phone, ip, channel, createdAt: now });
  }

  async countSends(phone: string, ip: string, now: Date): Promise<SendCounts> {
    const t = now.getTime();
    const count = sql<number>`count(*)::int`;
    const since = (ms: number) => new Date(t - ms);
    const [a, b, c] = await Promise.all([
      this.handle.db.select({ n: count }).from(codeSends).where(and(eq(codeSends.phoneE164, phone), gte(codeSends.createdAt, since(10 * MIN)))),
      this.handle.db.select({ n: count }).from(codeSends).where(and(eq(codeSends.phoneE164, phone), gte(codeSends.createdAt, since(24 * 60 * MIN)))),
      this.handle.db.select({ n: count }).from(codeSends).where(and(eq(codeSends.ip, ip), gte(codeSends.createdAt, since(60 * MIN)))),
    ]);
    return { phone10Min: a[0]?.n ?? 0, phoneDay: b[0]?.n ?? 0, ipHour: c[0]?.n ?? 0 };
  }
}
