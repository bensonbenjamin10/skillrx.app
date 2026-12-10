import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sha256 } from './rules.ts';

// Run by `pnpm --filter @skillrx/db db:generate` straight after drizzle-kit. Records what the generator wrote, so
// the rules check can tell a hand-edited migration (CLAUDE.md §3 rule 6).
const dir = resolve(import.meta.dirname, '../../packages/db/drizzle');
const sums: Record<string, string> = {};
for (const name of readdirSync(dir).filter((n) => n.endsWith('.sql')).sort()) sums[name] = sha256(readFileSync(resolve(dir, name), 'utf8'));
writeFileSync(resolve(dir, 'checksums.json'), JSON.stringify(sums, null, 2) + '\n');
console.warn(`checksums written for ${Object.keys(sums).length} migration(s)`);
