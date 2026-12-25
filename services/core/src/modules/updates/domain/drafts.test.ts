import { readdirSync, readFileSync } from 'node:fs';
import { UpdateDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { checkClaims } from './claims';

const dir = new URL('../../../../../../content/updates/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.json') && !f.endsWith('.correction.json'));

/** The updates kept in the repo (`content/updates`) are sound before anyone is asked to sign them off. */
describe('the updates in the repo', () => {
  it.each(files)('%s is an update, named after its file, with every number resting on a quoted claim', (file) => {
    const d = UpdateDocument.parse(JSON.parse(readFileSync(new URL(file, dir), 'utf8')));
    expect(`${d.slug}.json`).toBe(file);
    // The quotes stand in for the originals: this finds a number or a claim nothing rests on, not a misquote.
    const originals = new Map<string, string>();
    for (const c of d.claims) if (c.url && c.quote) originals.set(c.url, `${originals.get(c.url) ?? ''}\n${c.quote}`);
    expect(checkClaims(d, originals).filter((c) => c.state !== 'supported')).toEqual([]);
  });
});
