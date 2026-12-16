import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { mcpAuthorizations, mcpConfirmations, mcpGrants } from '@skillrx/db/schema/ops';
import { and, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DoctorEraser } from '../../../platform/erasure';

/**
 * Account deletion (platform/erasure.ts), for a doctor who once connected the admin connector: their confirmations,
 * their grants (the retired refresh tokens of a grant go with it) and their sign-in requests.
 * **Kept on purpose:** `mcp_tool_calls`, the record of what an admin did through the connector, as content keeps its
 * audit trail; its link to the grant is cleared by the database.
 *
 * Also any admin's confirmation that names this doctor (`set_doctor_credentials`, `delete_doctor_account`,
 * `keep_doctor_account`, `grant_plan` or `revoke_grant` on them: the card's headline holds their name, its step their
 * id, and a grant's step the admin's reason). It is a preview of a change
 * to an account that no longer exists, and the connector's own sweep runs only when an admin previews something
 * (PR 72 review, L1).
 *
 * One of those can be running right now: where the server deletes at once, the confirm of `delete_doctor_account` is
 * what started this very erasure. That row is not deleted but emptied of the doctor (its steps lose their paths and
 * bodies, its headline the name), so the confirm can record its outcome and a repeat of it answers "already applied"
 * and not "not found" (PR 74 review, L2). The connector's sweep removes it a day after its expiry.
 */
const EMPTIED = 'A change to an account that has since been deleted';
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
      const running = and(isNotNull(mcpConfirmations.usedAt), isNull(mcpConfirmations.finishedAt));
      for (const row of await tx.select({ id: mcpConfirmations.id, steps: mcpConfirmations.steps, summary: mcpConfirmations.summary }).from(mcpConfirmations).where(and(named, running)).for('update')) {
        const steps = row.steps.map((s) => ({ method: (s as { method?: unknown }).method, path: '/v1/erased', label: (s as { label?: unknown }).label }));
        await tx.update(mcpConfirmations).set({ steps, summary: { ...row.summary, headline: EMPTIED } }).where(eq(mcpConfirmations.id, row.id));
      }
      gone += (await tx.delete(mcpConfirmations).where(named).returning({ id: mcpConfirmations.id })).length;
      return gone;
    });
  }
}
