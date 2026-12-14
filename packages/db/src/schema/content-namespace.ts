import { pgSchema } from 'drizzle-orm/pg-core';

/**
 * The content context owns this Postgres schema. No other context reads its tables (CLAUDE.md §2). In a file of its
 * own so the context's table files (`content.ts`, `content-concepts.ts`) can both use it; import tables from
 * `@skillrx/db/schema/content`, the context's one entry.
 */
export const content = pgSchema('content');
