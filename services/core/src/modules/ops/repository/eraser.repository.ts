import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { mcpAuthorizations, mcpConfirmations, mcpGrants } from '@skillrx/db/schema/ops';
import { eq, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';

/**
 * Account deletion (platform/erasure.ts), for a doctor who once connected the admin connector: their confirmations,
 * their grants (the retired refresh tokens of a grant go with it) and their sign-in requests.
 * **Kept on purpose:** `mcp_tool_calls`, the record of what an admin did through the connector, as content keeps its
 * audit trail; its link to the grant is cleared by the database.
 *
 * Also any admin's confirmation that names this doctor (`set_doctor_credentials` on them: the card's headline holds
 * their name, its step their id). It is a preview of a change to an account that no longer exists, and the connector's
 * own sweep runs only when an admin previews something (PR 72 review, L1).
 */
const TABLES = [mcpConfirmations, mcpGrants, mcpAuthorizations] as const;

@Injectable()
export class OpsEraser implements DoctorEraser {
  readonly context = 'ops';
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  erase(doctorId: string): Promise<number> {
    return this.handle.db.transaction(async (tx) => {
      let gone = 0;
      for (const t of TABLES) gone += (await tx.delete(t).where(eq(t.doctorId, doctorId)).returning({ doctorId: t.doctorId })).length;
      const named = sql`(${mcpConfirmations.steps}::text || coalesce(${mcpConfirmations.result}::text, '')) like ${`%${doctorId}%`}`;
      gone += (await tx.delete(mcpConfirmations).where(named).returning({ id: mcpConfirmations.id })).length;
      return gone;
    });
  }
}
