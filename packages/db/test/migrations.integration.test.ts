import postgres from 'postgres';
import { afterAll, describe, expect, it } from 'vitest';
import { runMigrations } from '../src/migrate';

// Integration runs against a REAL disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
// Fail the file before anything can connect: without a URL, postgres.js would fall back to PG* env vars or localhost.
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

describe('migrations on a real Postgres', () => {
  const sql = postgres(url, { max: 1, onnotice: () => undefined });
  afterAll(async () => { await sql.end({ timeout: 5 }); });

  it('applies every migration twice without error and creates identity.doctors', async () => {
    await runMigrations(url);
    await runMigrations(url); // idempotent
    const rows = await sql`select table_name from information_schema.tables where table_schema = 'identity'`;
    expect(rows.map((r) => r.table_name)).toContain('doctors');
  });

  it('refuses a duplicate phone', async () => {
    const phone = `+9199${Date.now().toString().slice(-8)}`;
    await sql`insert into identity.doctors (phone_e164) values (${phone})`;
    await expect(sql`insert into identity.doctors (phone_e164) values (${phone})`).rejects.toThrow(/unique/i);
  });
});
