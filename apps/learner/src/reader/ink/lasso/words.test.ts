import type { Highlight } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { caughtMarks, caughtWords, rangeBoxes, type PlacedText } from './words';

// Two lines of 10 px a character: "In classic FUO the rule is " / "diagnose first, treat second."
const L1 = 'In classic FUO the rule is ';
const L2 = 'diagnose first, treat second.';
const TEXT: PlacedText = { anchor: { block: 'b-a' }, text: L1 + L2, x: 20, y: 100, lines: [{ text: L1, x: 0, y: 0, width: L1.length * 10, height: 24 }, { text: L2, x: 0, y: 24, width: L2.length * 10, height: 24 }] };
const hl = (id: string, from: number, to: number, style: Highlight['style'] = 'highlight'): Highlight => ({ id, anchor: { block: 'b-a', range: [from, to] }, origin: 'doctor', askId: null, label: null, style, colour: 'yellow', version: 2, fits: true, at: '2026-12-15T10:00:00.000Z' });
const box = (x0: number, y0: number, x1: number, y1: number) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
const dx = L1.length;

describe('words on their lines', () => {
  it('places a range across two lines', () => {
    expect(rangeBoxes(TEXT, 24, dx + 8)).toEqual([
      { x: 20 + 240, y: 100, width: 30, height: 24 },
      { x: 20, y: 124, width: 80, height: 24 },
    ]);
  });

  it('catches a mark more than half inside, not one mostly out', () => {
    // A loop round "diagnose first" (second line, x 20..170).
    const loop = box(10, 118, 175, 152);
    const marks = [hl('m-1', dx, dx + 14, 'circle'), hl('m-2', dx + 16, dx + 28), { ...hl('m-3', 0, 2), anchor: { block: 'b-x', range: [0, 2] as [number, number] } }];
    expect(caughtMarks(loop, [TEXT], marks).map((m) => [m.highlight.id, m.quote])).toEqual([['m-1', 'diagnose first']]);
  });

  it('catches whole printed words more than half inside', () => {
    // Over "diagnose fi": "first" is less than half in.
    const picked = caughtWords(box(10, 118, 125, 152), [TEXT]);
    expect(picked).toEqual({ anchor: { block: 'b-a', range: [dx, dx + 8] }, quote: 'diagnose' });
    expect(caughtWords(box(500, 500, 600, 600), [TEXT])).toBeNull();
  });

  it('places words after a play link or a missed concept’s dot where they are drawn (review L3)', () => {
    // Stored "see video now, then rest"; drawn with the play link's ' ► ' and ' ' round "video", and a dot after "then".
    const stored = 'see video now, then rest';
    const drawn = 'see  ► video  now, then • rest';
    const t: PlacedText = { anchor: { block: 'b-a' }, text: stored, x: 0, y: 0, lines: [{ text: drawn, x: 0, y: 0, width: drawn.length * 10, height: 20 }] };
    const at = (w: string) => rangeBoxes(t, stored.indexOf(w), stored.indexOf(w) + w.length)[0]!;
    expect(at('see')).toMatchObject({ x: 0, width: 30 });
    expect(at('video')).toMatchObject({ x: drawn.indexOf('video') * 10, width: 50 });
    expect(at('now')).toMatchObject({ x: drawn.indexOf('now') * 10, width: 30 });
    expect(at('rest')).toMatchObject({ x: drawn.indexOf('rest') * 10, width: 40 });
    // Nothing added: the places are the stored ones.
    expect(rangeBoxes(TEXT, 3, 10)).toEqual([{ x: 50, y: 100, width: 70, height: 24 }]);
  });
});
