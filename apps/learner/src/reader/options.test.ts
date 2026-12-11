import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { choiceColumns, SHORT_OPTION } from './options';

/** Every option in the content set, as authored (a string, or rich spans). */
function contentOptions(): { text: string }[] {
  const dir = join(__dirname, '../../../../content/medicine');
  const found: { text: string }[] = [];
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    const o = x as Record<string, unknown>;
    if (Array.isArray(o.options))
      for (const opt of o.options as { text: unknown }[]) {
        const t = opt.text;
        found.push({ text: typeof t === 'string' ? t : (t as { text: string }[]).map((s) => s.text).join('') });
      }
    Object.values(o).forEach(walk);
  };
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) walk(JSON.parse(readFileSync(join(dir, f), 'utf8')));
  return found;
}

describe('the answer-option list (round 3, A3-01)', () => {
  it('puts two to a row only when every option is short', () => {
    expect(choiceColumns([{ text: 'Lymphoma' }, { text: 'TB' }, { text: 'Still disease' }, { text: 'HIV' }])).toBe(1);
    expect(choiceColumns([{ text: 'Lymphoma' }, { text: 'TB' }, { text: 'Sarcoid' }, { text: 'HIV' }])).toBe(2);
    expect(choiceColumns([{ text: 'TB' }])).toBe(1);
  });

  it('gives the longest option in the content set a full-width row of its own', () => {
    const all = contentOptions();
    expect(all.length).toBeGreaterThan(0);
    const longest = all.reduce((a, b) => (b.text.length > a.text.length ? b : a));
    expect(longest.text.length).toBeGreaterThan(SHORT_OPTION);
    expect(choiceColumns([longest, { text: 'TB' }, { text: 'HIV' }, { text: 'Lymphoma' }])).toBe(1);
  });
});
