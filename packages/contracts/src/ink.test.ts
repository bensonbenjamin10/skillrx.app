import { describe, expect, it } from 'vitest';
import { decodeInkPoints, encodeInkPoints, INK_POINTS_MAX, INK_POINTS_TEXT_MAX, type InkPoint, inkBounds, inkMarginBounds } from './ink-codec';
import { InkChangeBody, InkChangeResponse, InkFrame, InkFrameEntry, inkFrameMatters, InkResponse, InkSummaryResponse, InkSyncBody, NewInkStroke } from './ink';
import { SectionNoteBody } from './section-notes';

const PX = inkBounds('px', 600);
const read = (text: string) => decodeInkPoints(text, PX);
const b64 = (bytes: number[]) => Buffer.from(bytes).toString('base64url');

describe('the ink points codec', () => {
  it('is pinned: the app and the server spell one stroke the same way', () => {
    const stroke = [{ x: 0, y: 0 }, { x: 10, y: -5 }, { x: 125, y: 300 }];
    // Bytes 01 | 00 00 | 14 09 (+10, -5) | E6 01, E2 04 (+115 = 230, +305 = 610, as varints).
    expect(encodeInkPoints(stroke)).toBe('AQAAFAnmAeIE');
    expect(read('AQAAFAnmAeIE')).toEqual({ ok: true, points: stroke });
  });
  it('reads back what it wrote, and the same string again (one spelling a stroke)', () => {
    let seed = 7;
    const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
    for (let t = 0; t < 200; t++) {
      const pts: InkPoint[] = Array.from({ length: 1 + rnd(400) }, () => ({ x: rnd(12001) - 6000, y: rnd(220001) - 20000 }));
      const text = encodeInkPoints(pts);
      expect(text).toMatch(/^[A-Za-z0-9_-]+$/);
      const back = read(text);
      expect(back).toEqual({ ok: true, points: pts });
      if (back.ok) expect(encodeInkPoints(back.points)).toBe(text);
      expect(text).toBe(b64([...Buffer.from(text, 'base64url')]));
    }
  });
  it('fits 2,000 points at the widest jumps in the text limit; one more point is refused both ways', () => {
    const far = Array.from({ length: INK_POINTS_MAX }, (_, i) => ({ x: i % 2 ? 12000 : -6000, y: i % 2 ? 200000 : -20000 }));
    const text = encodeInkPoints(far);
    expect(text.length).toBeLessThan(INK_POINTS_TEXT_MAX);
    expect(read(text).ok).toBe(true);
    expect(() => encodeInkPoints([...far, { x: 0, y: 0 }])).toThrow(RangeError);
    expect(() => encodeInkPoints([])).toThrow(RangeError);
    expect(() => encodeInkPoints([{ x: 0.5, y: 0 }])).toThrow(RangeError);
    // What the reader refuses, the writer refuses first.
    expect(() => encodeInkPoints([{ x: 2 ** 30, y: 0 }])).toThrow(RangeError);
    expect(() => encodeInkPoints([{ x: 12001, y: 0 }], PX)).toThrow(RangeError);
    expect(encodeInkPoints([{ x: 12000, y: 0 }], PX)).toBe(encodeInkPoints([{ x: 12000, y: 0 }]));
    const tooMany = b64([1, ...Array.from({ length: (INK_POINTS_MAX + 1) * 2 }, () => 0)]);
    expect(read(tooMany)).toEqual({ ok: false, why: 'count' });
  });
  it('refuses every other spelling', () => {
    const good = encodeInkPoints([{ x: 3, y: 4 }]);
    expect(read(good).ok).toBe(true);
    const spelling: Array<[string, string]> = [
      ['nothing', ''],
      ['padding', `${good}=`],
      ['the other alphabet', good.replace(/.$/, '+')],
      ['a length base64 never has', `${good}AAAAA`.slice(0, good.length + 1)],
      ['another format', b64([2, 6, 8])],
      ['half a point', b64([1, 6])],
      ['a varint longer than it needs', b64([1, 0x86, 0x00, 8])],
      ['a varint past four bytes', b64([1, 0x80, 0x80, 0x80, 0x80, 0x01, 0])],
      ['a continuation with nothing after', b64([1, 6, 0x88])],
      ['bits past the last byte', b64([1, 6, 8, 2]).slice(0, -1) + 'B'],
    ];
    for (const [why, text] of spelling) expect(read(text), why).toEqual({ ok: false, why: 'spelling' });
    expect(read(b64([1]))).toEqual({ ok: false, why: 'count' });
  });
  it('stops at the first point outside the bounds; a picture has its own', () => {
    expect(read(encodeInkPoints([{ x: 0, y: 0 }, { x: 12001, y: 0 }]))).toEqual({ ok: false, why: 'bounds' });
    expect(read(encodeInkPoints([{ x: -6001, y: 0 }]))).toEqual({ ok: false, why: 'bounds' });
    expect(read(encodeInkPoints([{ x: 0, y: 200001 }]))).toEqual({ ok: false, why: 'bounds' });
    const box = inkBounds('box', 600);
    // The frame and a twentieth beyond it: a stroke starting on the caption or legend is out (M3).
    expect(decodeInkPoints(encodeInkPoints([{ x: -500, y: 10_500 }]), box).ok).toBe(true);
    expect(decodeInkPoints(encodeInkPoints([{ x: 10_501, y: 0 }]), box)).toEqual({ ok: false, why: 'bounds' });
    expect(decodeInkPoints(encodeInkPoints([{ x: 0, y: -501 }]), box)).toEqual({ ok: false, why: 'bounds' });
  });
  it('a margin note reaches a wide window’s margin: two columns past its edge, at most 4,000 px, and across the column (R1-183 m2)', () => {
    expect(inkMarginBounds('left', 600)).toEqual({ minX: -12_000, maxX: 18_000, minY: -20_000, maxY: 200_000 });
    expect(inkMarginBounds('right', 600)).toEqual({ minX: -18_000, maxX: 12_000, minY: -20_000, maxY: 200_000 });
    // A 2,560 px window with a 680 px column: its 940 px margin is inside (the column bounds stop at −680 px).
    expect(decodeInkPoints(encodeInkPoints([{ x: -9_400, y: 0 }]), inkMarginBounds('left', 680)).ok).toBe(true);
    expect(decodeInkPoints(encodeInkPoints([{ x: -9_400, y: 0 }]), inkBounds('px', 680)).ok).toBe(false);
    // The cap: a 3,000 px column reaches 4,000 px, not 6,000.
    expect(inkMarginBounds('left', 3000).minX).toBe(-40_000);
    expect(inkMarginBounds('right', 3000).maxX).toBe(40_000);
  });
});

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const frame = { width: 600, textScale: 1.15, platform: 'ios', layout: 3, device: 'tablet' } as const;
const stroke = (n: number) => ({ id: id(n), block: 'b-definition', tool: 'pen', colour: 'ink', size: 20, space: 'px', points: encodeInkPoints([{ x: 1, y: 2 }]) });

describe('the ink change', () => {
  it('a change adds with its frame, or erases, hides or keeps; ids are lower-cased', () => {
    const add = InkChangeBody.parse({ topic: 'fuo', version: 3, step: 1, frame, add: [{ ...stroke(1), id: id(1).toUpperCase() }] });
    expect(add.add![0]!.id).toBe(id(1));
    expect(InkChangeBody.safeParse({ topic: 'fuo', version: 3, step: 1, erase: [id(1)], hide: [id(2)] }).success).toBe(true);
    expect(InkChangeBody.safeParse({ topic: 'fuo', version: 3, step: 2, keep: [id(1)] }).success).toBe(true);
  });
  it('an Undo needs only its step', () => {
    expect(InkChangeBody.safeParse({ topic: 'fuo', step: 2, applied: false }).success).toBe(true);
    expect(InkChangeBody.safeParse({ step: 2, applied: false }).success).toBe(false);
    expect(InkChangeBody.safeParse({ topic: 'fuo', step: 2, applied: true }).success).toBe(false);
  });
  it('refuses a change with nothing, no note, strokes without a frame, an id twice, the nil id or an unknown field', () => {
    for (const bad of [
      { topic: 'fuo', version: 3, step: 1 },
      { step: 1, erase: [id(1)] },
      { topic: 'fuo', version: 3, step: 1, add: [stroke(1)] },
      { topic: 'fuo', version: 3, step: 1, frame, add: [stroke(1), stroke(1)] },
      { topic: 'fuo', version: 3, step: 1, erase: [id(1), id(1)] },
      { topic: 'fuo', version: 3, step: 1, erase: ['00000000-0000-0000-0000-000000000000'] },
      { topic: 'fuo', version: 3, step: 0, erase: [id(1)] },
      { topic: 'fuo', version: 3, step: 1, erase: [id(1)], pressure: true },
      { topic: 'fuo', version: 3, step: 1, erase: [id(1)], keep: [id(1)] },
      { topic: 'fuo', version: 3, step: 1, erase: ['ffffffff-ffff-ffff-ffff-ffffffffffff'] },
    ]) expect(InkChangeBody.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
  });
  it('a frame is whole px, a text scale to 0.01, and never the web', () => {
    expect(InkFrame.safeParse(frame).success).toBe(true);
    expect(InkFrame.safeParse({ ...frame, textScale: 1.155 }).success).toBe(false);
    expect(InkFrame.safeParse({ ...frame, platform: 'web' }).success).toBe(false);
    expect(InkFrame.safeParse({ ...frame, width: 600.5 }).success).toBe(false);
  });
  it('a wide block’s drawn width rides on the frame, only for blocks the change adds to; the list drops a frame field it does not know', () => {
    const wide = { ...frame, blockWidths: { 'b-definition': 1240 } };
    expect(InkChangeBody.safeParse({ topic: 'fuo', version: 3, step: 1, frame: wide, add: [stroke(1)] }).success).toBe(true);
    expect(InkChangeBody.safeParse({ topic: 'fuo', version: 3, step: 1, frame: { ...frame, blockWidths: { 'b-other': 1240 } }, add: [stroke(1)] }).success).toBe(false);
    expect(InkFrame.safeParse({ ...frame, blockWidths: { 'b-definition': 12.5 } }).success).toBe(false);
    expect(InkFrameEntry.parse({ ...wide, id: id(9), later: 1 })).toEqual({ ...wide, id: id(9) });
  });
  it('a stroke names a block, a tool, a colour and a space; its points are base64url (their meaning is judged by the server)', () => {
    expect(NewInkStroke.safeParse(stroke(1)).success).toBe(true);
    expect(NewInkStroke.safeParse({ ...stroke(1), points: 'AQ==' }).success).toBe(false);
    expect(NewInkStroke.safeParse({ ...stroke(1), tool: 'lasso' }).success).toBe(false);
    expect(NewInkStroke.safeParse({ ...stroke(1), colour: 'green' }).success).toBe(false);
  });
  it('a margin note is a stroke with a side, left or right, only in px; absent is on the column (R1-183)', () => {
    for (const side of ['left', 'right'] as const) expect(NewInkStroke.parse({ ...stroke(1), side }).side).toBe(side);
    expect(NewInkStroke.parse(stroke(1))).not.toHaveProperty('side');
    for (const side of ['top', 'LEFT', '', null, 1]) expect(NewInkStroke.safeParse({ ...stroke(1), side }).success, String(side)).toBe(false);
    expect(NewInkStroke.safeParse({ ...stroke(1), space: 'box', side: 'left' }).success).toBe(false);
    expect(InkChangeBody.safeParse({ topic: 'fuo', version: 3, step: 1, frame, add: [{ ...stroke(1), side: 'right' }] }).success).toBe(true);
  });
  it('only column px ink waits for its frame: a margin note and picture ink show at any frame (R1-183)', () => {
    expect(inkFrameMatters({ space: 'px' })).toBe(true);
    expect(inkFrameMatters({ space: 'px', side: null })).toBe(true);
    expect(inkFrameMatters({ space: 'px', side: 'left' })).toBe(false);
    expect(inkFrameMatters({ space: 'px', side: 'right' })).toBe(false);
    expect(inkFrameMatters({ space: 'box' })).toBe(false);
  });
  it('a sync carries 1 to 100 changes, each with its id', () => {
    const change = { topic: 'fuo', version: 3, step: 1, erase: [id(1)] };
    expect(InkSyncBody.safeParse({ changes: [{ id: id(9), change }] }).success).toBe(true);
    expect(InkSyncBody.safeParse({ changes: [] }).success).toBe(false);
    expect(InkSyncBody.safeParse({ changes: Array.from({ length: 101 }, (_, i) => ({ id: id(i + 1), change })) }).success).toBe(false);
  });
});

describe('ink replies, read by an older build of her other device', () => {
  const s = { id: id(1), block: 'b-t', section: 'h', after: null, tool: 'pen', colour: 'ink', size: 20, space: 'px', points: 'AQAA', frame: id(2), version: 3, fits: true, at: '2026-12-14T10:00:00.000Z' };
  it('leaves out a stroke it cannot draw, draws an unknown colour as ink, and reads an unknown reason as invalid', () => {
    const list = InkResponse.parse({ topic: 'fuo', rev: 4, liveVersion: 3, limit: { strokes: 1500, points: 300000 }, used: { strokes: 3, points: 9 }, frames: [], strokes: [s, { ...s, id: id(3), tool: 'brush' }, { ...s, id: id(4), space: 'page' }, { ...s, id: id(5), colour: 'green' }] });
    expect(list.strokes.map((x) => [x.id, x.colour])).toEqual([[id(1), 'ink'], [id(5), 'ink']]);
    expect(InkChangeResponse.parse({ applied: true, step: 1, rev: 4, dropped: [{ id: id(1), why: 'tooLate' }] }).dropped[0]!.why).toBe('invalid');
  });
  it('reads a margin note’s side, leaves out one with a side it does not know, and counts margin notes as 0 from an older server', () => {
    const list = InkResponse.parse({ topic: 'fuo', rev: 4, liveVersion: 3, limit: { strokes: 1500, points: 300000 }, used: { strokes: 2, points: 6 }, frames: [], strokes: [{ ...s, side: 'left' }, { ...s, id: id(3), side: 'top' }, { ...s, id: id(4) }] });
    expect(list.strokes.map((x) => [x.id, x.side])).toEqual([[id(1), 'left'], [id(4), undefined]]);
    const summary = InkSummaryResponse.parse({ topic: 'fuo', rev: 4, blocks: [{ block: 'b-t', section: 'h', strokes: 2, dimmed: 0 }], notes: 0 });
    expect(summary.blocks[0]!.margin).toBe(0);
  });
});

describe('a typed note', () => {
  it('is written with its note, version, section and words, or deleted with a step', () => {
    expect(SectionNoteBody.safeParse({ topic: 'fuo', version: 3, section: 'h-what', text: 'Ask about travel.', step: 1 }).success).toBe(true);
    expect(SectionNoteBody.safeParse({ topic: 'fuo', version: 3, section: '', text: 'Before the first heading.', step: 1 }).success).toBe(true);
    expect(SectionNoteBody.safeParse({ step: 2, deleted: true }).success).toBe(true);
    expect(SectionNoteBody.safeParse({ topic: 'fuo', version: 3, section: 'h-what', text: 'Two lines\nand a\ttab.', step: 1 }).success).toBe(true);
    for (const bad of [
      { topic: 'fuo', version: 3, section: 'h-what', text: '   ', step: 1 },
      { topic: 'fuo', version: 3, section: 'h-what', text: 'x'.repeat(2001), step: 1 },
      { topic: 'fuo', version: 3, section: 'h-what', text: 'a\u0000b', step: 1 },
      { step: 1, deleted: true },
      { step: 2, deleted: false },
    ]) expect(SectionNoteBody.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
  });
});
