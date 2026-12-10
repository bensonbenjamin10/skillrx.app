import { defineConfig } from 'drizzle-kit';

// Migrations are generated from src/schema and checked in. Never hand-edit drizzle/*.sql (CLAUDE.md §3 rule 6).
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema/index.ts',
  out: './drizzle',
  strict: true,
});
