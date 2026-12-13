import { sql } from 'drizzle-orm';
import { check, date, integer, primaryKey, text } from 'drizzle-orm/pg-core';
import { learning } from './learning-namespace';

/**
 * The website's Ask Rx demo (ADR-0021): how many model calls were made in an India day, for one visitor, for one
 * network address, and in all. The only state the demo keeps. `key` is a keyed hash whose key changes every day (the
 * service derives it from the day), never a visitor id or an address; for `all` it is empty. Rows of a day are
 * deleted once that day is over. No doctor is in here, so account deletion does not touch it.
 */
export const rxDemoCounts = learning.table(
  'rx_demo_counts',
  {
    day: date('day').notNull(),
    kind: text('kind').notNull(),
    key: text('key').notNull(),
    count: integer('count').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.kind, t.key] }),
    check('rx_demo_counts_kind_ck', sql`${t.kind} in ('visitor', 'address', 'all')`),
    check('rx_demo_counts_count_ck', sql`${t.count} >= 0`),
  ],
);
