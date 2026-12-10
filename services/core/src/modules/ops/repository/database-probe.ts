/** Port: can the API reach its database? Implemented by database-probe.repository.ts. */
export interface DatabaseProbe {
  ping(): Promise<boolean>;
}
export const DATABASE_PROBE = Symbol('DATABASE_PROBE');
