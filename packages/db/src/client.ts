import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

/** No relational schema is attached: a repository must import its own context's tables to query them. */
export type Db = PostgresJsDatabase;

export interface DbHandle {
  db: Db;
  /** Closes the pool. Call on shutdown. */
  close: () => Promise<void>;
}

/** Opens a pooled connection. Only services/core repositories and adapters call this. */
export function createDb(url: string, opts: { max?: number } = {}): DbHandle {
  // connect_timeout: a blackholed database fails fast instead of queueing requests for 30 s.
  const sql = postgres(url, { max: opts.max ?? 10, prepare: false, connect_timeout: 5, onnotice: () => undefined });
  return { db: drizzle(sql), close: () => sql.end({ timeout: 5 }) };
}
