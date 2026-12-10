import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sha256 } from './rules.ts';

// Run by `pnpm --filter @skillrx/db db:generate` straight after drizzle-kit. Records what the generator wrote, so
// the rules check can tell a hand-edited migration (CLAUDE.md §3 rule 6).
const dir = resolve(import.meta.dirname, '../../packages/db/drizzle');
// Append-only: an existing entry is never rewritten, so re-running after a hand edit cannot bless the edit.
const file = resolve(dir, 'checksums.json');
const sums: Record<string, string> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
let added = 0;
for (const name of readdirSync(dir).filter((n) => n.endsWith('.sql')).sort()) {
  const hash = sha256(readFileSync(resolve(dir, name), 'utf8'));
  if (sums[name] === undefined) { sums[name] = hash; added++; }
  else if (sums[name] !== hash) {
    console.error(`✗ ${name} changed after it was generated. Revert it; change the schema and generate a new migration.`);
    process.exit(1);
  }
}
writeFileSync(file, JSON.stringify(sums, null, 2) + '\n');
console.warn(`checksums: ${added} new migration(s) recorded`);
