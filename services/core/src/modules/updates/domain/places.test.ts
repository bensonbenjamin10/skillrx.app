import { readdirSync, readFileSync } from 'node:fs';
import { type ClaimCheck, UpdateDocument, updateLines } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { short } from './claims';
import { placesOf } from './places';

const dir = new URL('../../../../../../content/updates/', import.meta.url);
const docs = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !f.endsWith('.correction.json'))
  .map((f) => UpdateDocument.parse(JSON.parse(readFileSync(new URL(f, dir), 'utf8'))));
const look = (id: string, text: string): ClaimCheck => ({ id, text, state: 'look', why: 'x', quote: null, url: null, sourceName: 'WHO' });

describe('the places a marked line stands at', () => {
  it('are found for every line the second reader may doubt, and their words are that line’s', () => {
    for (const d of docs)
      for (const l of updateLines(d)) {
        const at = placesOf(d, [look('line-1', short(l.words))])['line-1'] ?? [];
        expect(at.length, `${l.where}: ${l.words}`).toBeGreaterThan(0);
        for (const p of at) expect(l.words).toContain(p.words);
      }
  });
  it('are, for a claim, itself and the lines that say it; none for one that is supported or for the whole reading', () => {
    for (const d of docs) {
      const c = d.claims[0]!;
      const out = placesOf(d, [look(c.id, c.text), { ...look(d.claims[1]!.id, 'x'), state: 'supported' }, look('second-reading', 'Every line')]);
      expect(Object.keys(out)).toEqual([c.id]);
      expect(out[c.id]!.map((p) => p.at)).toContain(`claim.${c.id}.text`);
      expect(out[c.id]!.length).toBeLessThanOrEqual(8);
    }
  });
});
