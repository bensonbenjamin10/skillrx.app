import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { refreshTokens } from '@skillrx/db/schema/identity';
import { and, eq, gt, inArray, isNull } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { Sessions, SpendResult } from './sessions';

@Injectable()
export class DrizzleSessions implements Sessions {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async issue(doctorId: string, familyId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.handle.db.insert(refreshTokens).values({ doctorId, familyId, tokenHash, expiresAt });
  }

  async spend(tokenHash: string, now: Date): Promise<SpendResult> {
    // The conditional UPDATE is the lock: of two concurrent spends, exactly one gets the row back.
    const [spent] = await this.handle.db
      .update(refreshTokens)
      .set({ rotatedAt: now })
      .where(
        and(
          eq(refreshTokens.tokenHash, tokenHash),
          isNull(refreshTokens.rotatedAt),
          isNull(refreshTokens.revokedAt),
          gt(refreshTokens.expiresAt, now),
        ),
      )
      .returning({ doctorId: refreshTokens.doctorId, familyId: refreshTokens.familyId });
    if (spent) return { kind: 'rotated', ...spent };
    const [old] = await this.handle.db
      .select({ familyId: refreshTokens.familyId, rotatedAt: refreshTokens.rotatedAt, revokedAt: refreshTokens.revokedAt })
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);
    if (old?.rotatedAt && !old.revokedAt) return { kind: 'reused', familyId: old.familyId, rotatedAt: old.rotatedAt };
    return { kind: 'invalid' };
  }

  async revokeFamily(familyId: string, now: Date): Promise<void> {
    await this.handle.db
      .update(refreshTokens)
      .set({ revokedAt: now })
      .where(and(eq(refreshTokens.familyId, familyId), isNull(refreshTokens.revokedAt)));
  }

  async revokeFamilyOf(tokenHash: string, now: Date): Promise<void> {
    const family = this.handle.db.select({ f: refreshTokens.familyId }).from(refreshTokens).where(eq(refreshTokens.tokenHash, tokenHash));
    await this.handle.db
      .update(refreshTokens)
      .set({ revokedAt: now })
      .where(and(inArray(refreshTokens.familyId, family), isNull(refreshTokens.revokedAt)));
  }
}
