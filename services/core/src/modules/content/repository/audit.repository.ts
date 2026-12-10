import type { DbHandle } from '@skillrx/db';
import { audit } from '@skillrx/db/schema/content';
import type { Actor } from './topics';

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];

/** Writes one audit row inside the caller's transaction, so the row exists exactly when the change does. */
export async function writeAudit(
  tx: Tx,
  actor: Actor,
  entry: { action: string; target: string; version: number | null; detail: Record<string, unknown> },
  now: Date,
): Promise<void> {
  await tx.insert(audit).values({ at: now, actorId: actor.doctorId, traceId: actor.traceId, ...entry });
}

export type { Tx };
