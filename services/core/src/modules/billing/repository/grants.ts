/** A grant still open (running, or set to start later). */
export interface OpenGrant {
  id: string;
  plan: string;
  periodStart: Date;
  periodEnd: Date;
}

/** Who did it and why, for the audit row written with the change. */
export interface GrantActor {
  adminId: string;
  reason: string;
  traceId: string;
}

/**
 * Port: plans an admin grants (R1-185). Each write runs in one transaction under the doctor's plan lock (the same lock
 * as checkout and the store webhook), and writes its `grant_audit` row in that transaction.
 */
export interface PlanGrants {
  /** The doctor's grants that are open now or start later. */
  open(doctorId: string, now: Date): Promise<OpenGrant[]>;
  /**
   * Writes an entitlement (source 'grant', external_ref = `grantId`) from `now` to `end`. `already` when this grantId
   * was granted before to the same doctor and plan; `conflict` when it was used for another doctor or plan. Either
   * way nothing changes.
   */
  grant(input: { grantId: string; doctorId: string; plan: string; end: Date; now: Date; by: GrantActor }): Promise<'granted' | 'already' | 'conflict'>;
  /**
   * Ends every open grant of the doctor now (status 'expired', its end cut to now; one set to start later ends before
   * it starts), and moves web plans queued on from it earlier, as a refund does. Returns how many it ended.
   */
  revokeAll(input: { doctorId: string; now: Date; by: GrantActor }): Promise<number>;
}
export const PLAN_GRANTS = Symbol('PLAN_GRANTS');
