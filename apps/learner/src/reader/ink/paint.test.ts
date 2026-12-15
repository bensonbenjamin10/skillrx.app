import { encodeInkPoints } from '@skillrx/contracts';
import { readerTheme } from '@skillrx/tokens';
import { describe, expect, it } from 'vitest';
import { decodeInk, inkExtent, placeLine } from './engine';
import { inkColour, paintLines } from './paint';
import { BLOCK_GAP_PX, asWritten, writtenOn } from './preview';

const FRAME = { id: '11111111-1111-4111-8111-111111111111', width: 680, textScale: 1, platform: 'ios' as const, layout: 1, device: 'tablet' as const };
const stroke = (over: Record<string, unknown> = {}) => ({
  id: '22222222-2222-4222-8222-222222222222', block: 'b-1', section: '', after: null, tool: 'pen' as const, colour: 'blue' as const, size: 25,
  space: 'px' as const, points: encodeInkPoints([{ x: 0, y: 0 }, { x: 100, y: 0 }]), frame: FRAME.id, version: 1, fits: true, at: '2026-12-15T10:00:00.000Z', ...over,
});

describe('painting ink in the reading theme', () => {
  it('takes the pen’s colours from the theme, night included, and the highlighter’s yellow from its own token', () => {
    for (const t of Object.values(readerTheme)) {
      expect([inkColour(t, 'ink'), inkColour(t, 'red'), inkColour(t, 'blue'), inkColour(t, 'yellow')]).toEqual([t.penInk, t.penRed, t.penBlue, t.penHighlighter]);
    }
  });

  it('gives each line a path, its width and whether it is a highlighter', () => {
    const { lines } = decodeInk([stroke(), stroke({ id: '33333333-3333-4333-8333-333333333333', tool: 'highlighter', colour: 'yellow' })], [FRAME]);
    const paint = paintLines(lines.map((l) => placeLine(l, { width: 0, height: 0 })), readerTheme.paper);
    expect(paint[0]).toEqual({ key: lines[0]!.id, d: 'M0 0L10 0', colour: readerTheme.paper.penBlue, width: 2.5, highlighter: false });
    expect(paint[1]!.highlighter).toBe(true);
  });
});

describe('ink as written', () => {
  it('says which device it was written on', () => {
    const { lines } = decodeInk([stroke()], [FRAME]);
    expect(writtenOn(lines)).toBe('Written on your tablet');
    expect(writtenOn(decodeInk([stroke()], [{ ...FRAME, device: 'phone' }]).lines)).toBe('Written on your phone');
    // Mixed devices name both (L6), whichever line comes first.
    const PHONE = { ...FRAME, id: '44444444-4444-4444-8444-444444444444', device: 'phone' as const, width: 342 };
    const mixed = decodeInk([stroke({ frame: PHONE.id }), stroke({ id: '33333333-3333-4333-8333-333333333333' })], [FRAME, PHONE]).lines;
    expect(writtenOn(mixed)).toBe('Written on your tablet and phone');
  });

  it('puts picture ink on a picture of the width it was written at', () => {
    const { lines } = decodeInk([stroke({ space: 'box', points: encodeInkPoints([{ x: 10_000, y: 10_000 }]) })], [FRAME]);
    expect(asWritten(lines)[0]!.points).toEqual([{ x: 680, y: 510 }]);
    // At the picture's own shape where the note has it (L1): a 3:4 picture is taller than it is wide.
    expect(asWritten(lines, new Map([['b-1', 4 / 3]]))[0]!.points[0]!.y).toBeCloseTo(906.67, 1);
  });

  it('stacks each block’s ink under the one before it, so two blocks’ ink never overlaps (N1)', () => {
    const at = (y: number) => encodeInkPoints([{ x: 20, y }, { x: 200, y: y + 30 }]);
    const { lines } = decodeInk(
      [
        stroke({ block: 'b-1', points: at(10) }),
        stroke({ id: '33333333-3333-4333-8333-333333333333', block: 'b-2', points: at(12) }),
        stroke({ id: '44444444-4444-4444-8444-444444444444', block: 'b-1', points: at(60) }),
        stroke({ id: '55555555-5555-4555-8555-555555555555', block: 'b-3', points: at(0) }),
      ],
      [FRAME],
    );
    const placed = asWritten(lines);
    const boxes = ['b-1', 'b-2', 'b-3'].map((b) => inkExtent(placed.filter((p) => p.line.block === b))!);
    // The first block's ink stays where she wrote it; each next block's starts the gap under the one above.
    expect(boxes[0]!.minY).toBe(inkExtent(asWritten(lines.filter((l) => l.block === 'b-1')))!.minY);
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i]!.minY).toBeCloseTo(boxes[i - 1]!.maxY + BLOCK_GAP_PX);
      expect(boxes[i]!.minY).toBeGreaterThan(boxes[i - 1]!.maxY);
    }
    // Across, every line keeps its written place.
    expect(placed.map((p) => p.points.map((q) => q.x))).toEqual(lines.map((l) => l.points.map((q) => q.x)));
  });
});
