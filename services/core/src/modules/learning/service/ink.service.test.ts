import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { encodeInkPoints } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { etagMatches, inkEtag, pointsIn } from './ink.service';

describe('the list’s ETag', () => {
  const etag = inkEtag(17, 3);
  it('is her counter, the live version and the print scheme', () => expect(etag).toBe('"17.3.b1"'));
  it('matches by weak comparison: a weakened tag, one in a list, or `*`; nothing else', () => {
    for (const h of ['"17.3.b1"', 'W/"17.3.b1"', '"1.1.b1", W/"17.3.b1"', '*', ' * ']) expect(etagMatches(h, etag)).toBe(true);
    for (const h of [undefined, '', '"17.3"', '"18.3.b1"', 'W/"17.4.b1"', '17.3.b1']) expect(etagMatches(h, etag)).toBe(false);
  });
});

describe('the points a stroke adds, as the guard charges them', () => {
  it('counts the points the codec wrote, wide deltas too', () => {
    for (const n of [1, 3, 200, 2000]) expect(pointsIn(encodeInkPoints(Array.from({ length: n }, (_, i) => ({ x: i * 997 - 5000, y: (i % 7) * 30_000 }))))).toBe(n);
  });
});

describe('who reads ink', () => {
  it('only InkService injects the INK port (no other context or service reads her handwriting)', () => {
    const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith('.ts') && !e.name.endsWith('.test.ts') ? [join(dir, e.name)] : []));
    const root = join(__dirname, '../../..');
    const injecting = files(root).filter((f) => /@Inject\(INK\)/.test(readFileSync(f, 'utf8')));
    expect(injecting.map((f) => f.slice(root.length + 1))).toEqual(['modules/learning/service/ink.service.ts']);
  });
});
