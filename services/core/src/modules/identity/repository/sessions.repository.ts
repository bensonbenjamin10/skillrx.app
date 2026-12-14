import { Inject, Injectable } from '@nestjs/common';
import type { Db, DbHandle } from '@skillrx/db';
import { refreshTokens } from '@skillrx/db/schema/identity';
import { and, eq, gt, isNotNull, isNull, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { RotateResult, Sessions } from './sessions';
import { LOCKS } from '../../../platform/locks';

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
/** Advisory-lock namespace for refresh families (identity's send locks use 1001 and 1002). A deletion request takes it too. */
export const FAMILY_LOCK = LOCKS.identityFamily;
const lockFamily = (tx: Tx, familyId: string) => tx.execute(sql`select pg_advisory_xact_lock(${FAMILY_LOCK}, hashtext(${familyId}))`);

@Injectable()
export class DrizzleSessions implements Sessions {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async issue(doctorId: string, familyId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.handle.db.insert(refreshTokens).values({ doctorId, familyId, tokenHash, expiresAt });
  }

  async rotate(tokenHash: string, next: { hash: string; expiresAt: Date }, now: Date): Promise<RotateResult> {
    const [row] = await this.handle.db
      .select({ familyId: refreshTokens.familyId })
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);
    if (!row) return { kind: 'invalid' };
    return this.handle.db.transaction(async (tx): Promise<RotateResult> => {
      await lockFamily(tx, row.familyId);
      const [revoked] = await tx
        .select({ id: refreshTokens.id })
        .from(refreshTokens)
        .where(and(eq(refreshTokens.familyId, row.familyId), isNotNull(refreshTokens.revokedAt)))
        .limit(1);
      if (revoked) return { kind: 'invalid' };
      // Conditional UPDATE: of two concurrent spends of one token, exactly one gets the row back.
      const [spent] = await tx
        .update(refreshTokens)
        .set({ rotatedAt: now })
        .where(and(eq(refreshTokens.tokenHash, tokenHash), isNull(refreshTokens.rotatedAt), gt(refreshTokens.expiresAt, now)))
        .returning({ doctorId: refreshTokens.doctorId, familyId: refreshTokens.familyId });
      if (!spent) {
        const [old] = await tx.select({ rotatedAt: refreshTokens.rotatedAt }).from(refreshTokens).where(eq(refreshTokens.tokenHash, tokenHash));
        return old?.rotatedAt ? { kind: 'reused', familyId: row.familyId, rotatedAt: old.rotatedAt } : { kind: 'invalid' };
      }
      await tx.insert(refreshTokens).values({ doctorId: spent.doctorId, familyId: spent.familyId, tokenHash: next.hash, expiresAt: next.expiresAt });
      return { kind: 'rotated', ...spent };
    });
  }

  async liveSuccessor(successorHash: string, now: Date): Promise<{ doctorId: string; expiresAt: Date } | null> {
    const [r] = await this.handle.db
      .select({ doctorId: refreshTokens.doctorId, familyId: refreshTokens.familyId, expiresAt: refreshTokens.expiresAt })
      .from(refreshTokens)
      .where(and(eq(refreshTokens.tokenHash, successorHash), isNull(refreshTokens.rotatedAt), isNull(refreshTokens.revokedAt), gt(refreshTokens.expiresAt, now)))
      .limit(1);
    if (!r) return null;
    const [revoked] = await this.handle.db
      .select({ id: refreshTokens.id })
      .from(refreshTokens)
      .where(and(eq(refreshTokens.familyId, r.familyId), isNotNull(refreshTokens.revokedAt)))
      .limit(1);
    return revoked ? null : { doctorId: r.doctorId, expiresAt: r.expiresAt };
  }

  async revokeFamily(familyId: string, now: Date): Promise<void> {
    await this.handle.db.transaction(async (tx) => {
      await lockFamily(tx, familyId);
      await tx
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(and(eq(refreshTokens.familyId, familyId), isNull(refreshTokens.revokedAt)));
    });
  }

  async revokeFamilyOf(tokenHash: string, now: Date): Promise<string | null> {
    const [row] = await this.handle.db
      .select({ familyId: refreshTokens.familyId, doctorId: refreshTokens.doctorId })
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);
    if (!row) return null;
    await this.revokeFamily(row.familyId, now);
    return row.doctorId;
  }
}
