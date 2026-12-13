import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { mcpAuthorizations, mcpConfirmations, mcpGrants } from '@skillrx/db/schema/ops';
import { eq } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';

/**
 * Account deletion (platform/erasure.ts), for a doctor who once connected the admin connector: their pending
 * confirmations, their grants (the retired refresh tokens of a grant go with it) and their sign-in requests.
 * **Kept on purpose:** `mcp_tool_calls`, the record of what an admin did through the connector, as content keeps its
 * audit trail; its link to the grant is cleared by the database.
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
      return gone;
    });
  }
}
