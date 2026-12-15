import { encodeInkPoints, type Block, type InkFrameEntry, type InkStroke } from '@skillrx/contracts';
import type { InkHere } from './engine';

/** Fixtures for the ink tests: a tablet frame, a stroke, and a short note with three sections. */
export const TABLET: InkFrameEntry = { id: '11111111-1111-4111-8111-111111111111', width: 680, textScale: 1, platform: 'android', layout: 1, device: 'tablet' };
export const WIDE_TABLE: InkFrameEntry = { ...TABLET, id: '55555555-5555-4555-8555-555555555555', blockWidths: { 'b-table': 900 } };

let n = 0;
/** A stroke with a fresh id each call. */
export function stroke(over: Partial<InkStroke> = {}): InkStroke {
  n += 1;
  return {
    id: `22222222-2222-4222-8222-${String(n).padStart(12, '0')}`,
    block: 'b-a',
    section: 'h-1',
    after: 'h-1',
    tool: 'pen',
    colour: 'red',
    size: 20,
    space: 'px',
    points: encodeInkPoints([{ x: 100, y: 50 }, { x: 300, y: 70 }]),
    frame: TABLET.id,
    version: 1,
    fits: true,
    at: '2026-12-15T10:00:00.000Z',
    ...over,
  };
}

/** h-1 (b-a, b-b) · h-2 (b-table, b-photo) · h-3 (b-c), with b-gone in the version she wrote on only. */
export const BLOCKS = [
  { type: 'heading', id: 'h-1', level: 1, text: 'One' },
  { type: 'text', id: 'b-a', content: [{ text: 'a' }] },
  { type: 'text', id: 'b-b', content: [{ text: 'b' }] },
  { type: 'heading', id: 'h-2', level: 1, text: 'Two' },
  { type: 'table', id: 'b-table', columns: ['x'], rows: [] },
  { type: 'image', id: 'b-photo', asset: { sha256: 'x', width: 1200, height: 1600 } },
  { type: 'heading', id: 'h-3', level: 1, text: 'Three' },
  { type: 'text', id: 'b-c', content: [{ text: 'c' }] },
] as unknown as Block[];
export const EVERY = new Set(BLOCKS.map((b) => b.id));

/** An Android tablet at the width she wrote at; the web. */
export const TABLET_HERE: InkHere = { platform: 'android', layout: 1, textScale: 1, columnWidth: 680 };
export const WEB_HERE: InkHere = { ...TABLET_HERE, platform: 'web', columnWidth: 720 };
