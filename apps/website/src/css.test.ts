import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { siteBreakpoint } from '@skillrx/tokens';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '..');
const sheets = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sheets(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
  );
const all = [...sheets(join(root, 'app')), ...sheets(join(root, 'src'))];
const widths = new Set(Object.values(siteBreakpoint).flatMap((w) => [`min-width: ${w}px`, `max-width: ${w - 1}px`]));

describe('stylesheets', () => {
  it.each(all.map((f) => [f.slice(root.length + 1), f]))('%s uses only the boards’ breakpoints and token colours', (_n, f) => {
    const css = readFileSync(f, 'utf8');
    for (const m of css.matchAll(/@media\s*\(([^)]+)\)/g)) {
      if (m[1]!.includes('prefers-reduced-motion')) continue;
      expect(widths.has(m[1]!.trim())).toBe(true);
    }
    // Colours come from the tokens (var(--…)); a hex value in a stylesheet would drift from @skillrx/tokens.
    expect(css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
  });
});
