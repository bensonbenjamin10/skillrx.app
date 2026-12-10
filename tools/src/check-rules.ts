import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { checkAll, type SourceFile } from './rules.ts';

// Tracked and new (not ignored) files: the same set CI sees.
const listed = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((p) => /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|sql|json|css)$/.test(p))
  .filter((p) => !/(^|\/)(node_modules|dist|\.next|\.expo)\//.test(p) && !p.endsWith('pnpm-lock.yaml'));

const files: SourceFile[] = [];
for (const path of listed) {
  try {
    files.push({ path, text: readFileSync(path, 'utf8') });
  } catch {
    // deleted in the working tree but still in the index
  }
}
// Size budgets apply to source, not to generated JSON snapshots.
const violations = checkAll(files.filter((f) => !(f.path.endsWith('.json') && f.path.includes('/drizzle/meta/') && !f.path.endsWith('_journal.json'))));
if (violations.length) {
  for (const v of violations) console.error(`✗ [${v.rule}] ${v.path}: ${v.message}`);
  console.error(`\n${violations.length} rule violation(s). Follow the rule or change it with an ADR (CLAUDE.md §3).`);
  process.exit(1);
}
console.warn(`✓ rules: ${files.length} files checked`);
