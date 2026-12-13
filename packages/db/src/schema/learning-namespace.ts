import { pgSchema } from 'drizzle-orm/pg-core';

/**
 * The learning context owns this Postgres schema. No other context reads its tables (CLAUDE.md §2). In a file of its
 * own so the context's table files (`learning.ts`, `learning-saved.ts`, `learning-highlights.ts`, `learning-demo.ts`) can all use it; import tables from
 * `@skillrx/db/schema/learning`, the context's one entry.
 */
export const learning = pgSchema('learning');
