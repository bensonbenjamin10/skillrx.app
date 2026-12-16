import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { TopicRead } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { asksFor, createInkCounts, inkCountOf } from '../../library/inkCounts';
import { cardInk } from '../../recall/cardInk';
import { sourceOf } from '../../recall/source';
import { filterRows } from '../marks/filter';
import { inkRows, inkSpots, withInk } from '../marks/inkRows';
import type { MarkRow } from '../marks/markRows';
import { sectionsOf } from '../model';
import { decodeInk } from './engine';
import { fingerLine, PEN_START, penMode } from './pen/mode';
import { TOUCH_IDLE, touchStep, type TouchEvent, type TouchMode, type TouchState } from './pen/touch';
import { BLOCKS, EVERY, TABLET, stroke } from './testInk';

/** Runs touch events through the pen's machine: the effects' kinds. */
function kinds(events: TouchEvent[], mode: TouchMode): string[] {
  let s: TouchState = TOUCH_IDLE;
  const out: string[] = [];
  for (const e of events) {
    const r = touchStep(s, e, mode);
    s = r.state;
    out.push(...r.effects.map((f) => f.kind));
  }
  return out;
}
const pt = (id: number, x: number, y = 100) => ({ id, at: { x, y }, abs: { x, y } });

/** Every source file under a folder, read. */
function sources(dir: string): { file: string; text: string }[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.tsx?$/.test(f) && !f.endsWith('.test.ts') ? [{ file: f, text: readFileSync(p, 'utf8') }] : [];
  });
}

/**
 * Narrative (R1-173, boards PenTouch and PenAcrossApp, D-86): a doctor reading on her tablet has "Draw with a finger" on.
 * Her pen hovers and the side of her hand lands on the glass: nothing happens. The pen writes on "b-a": "Draw with a
 * finger" turns off, and the Aa row says why. A finger brushes the glass with the tools open: a tiny dash, not saved.
 * Later she looks back: My marks' Ink chip shows only her ink; a recall card made from "b-a" shows that ink under the
 * answer; the Library's row for the note shows a pen and 2; Today shows no ink.
 */
describe('a doctor writes with her pen, and finds it everywhere she looks back', () => {
  it('walks: resting hand → pen writes → finger switch off → stray dot dropped → My marks Ink → recall card → Library → Today', async () => {
    let mode = penMode(PEN_START, { kind: 'finger', on: true });
    expect(mode).toMatchObject({ open: true, finger: true });

    // 1. The pen hovers; the side of her hand lands and slides: held, no ink, no scroll, no press.
    const hand: TouchEvent = { kind: 'down', touch: pt(5, 600), reported: 'touch', near: false, hovering: true };
    expect(kinds([hand, { kind: 'move', touches: [pt(5, 700)] }, { kind: 'up', ids: [5], left: 0 }], mode)).toEqual(['activate', 'end']);

    // 2. The pen lands (the tablet says so) and writes: the machine says the pen was used, and the tablet turns the
    //    finger off; the Aa row says why.
    const pen: TouchEvent = { kind: 'down', touch: pt(1, 100), reported: 'stylus', near: true, tool: 'stylus', hovering: true };
    const wrote = kinds([pen, { kind: 'move', touches: [pt(1, 160)] }, { kind: 'up', ids: [1], left: 0 }], mode);
    expect(wrote).toEqual(['activate', 'pen', 'draw', 'point', 'lift', 'end']);
    mode = penMode(mode, { kind: 'penUsed' });
    expect(mode).toMatchObject({ open: true, finger: false });
    expect(fingerLine({ tablet: true, penSeen: true, on: mode.finger })).toBe('Off on this tablet: a pen has been used here. Turn on to draw without one.');

    // 3. She turns it on again to draw without the pen; a finger brushing the glass leaves a tiny dash: not saved.
    mode = penMode(mode, { kind: 'finger', on: true });
    const brush = kinds([{ kind: 'down', touch: pt(2, 300), reported: 'touch', near: false }, { kind: 'move', touches: [pt(2, 306)] }, { kind: 'move', touches: [pt(2, 312)] }, { kind: 'up', ids: [2], left: 0 }], mode);
    expect(brush).toEqual(['activate', 'draw', 'point', 'point', 'drop', 'end']);

    // Her saved ink: two strokes on b-a (section One), one on b-c (section Three).
    const lines = decodeInk([stroke({ block: 'b-a' }), stroke({ block: 'b-a', colour: 'blue' }), stroke({ block: 'b-c', section: 'h-3', after: 'h-3' })], [TABLET]).lines;

    // 4. My marks: a highlight and two ink rows; the Ink chip shows the ink rows only, in the note's order.
    const sections = sectionsOf(BLOCKS);
    const highlight: MarkRow = { id: 'h1', key: 'b-b', rx: false, heading: 'Highlight · One', body: { kind: 'words', text: 'b' }, rxLine: null, opens: { block: 'b-b' } };
    const rows = withInk([highlight], inkRows(inkSpots(lines), BLOCKS, sections, EVERY, new Map()), BLOCKS, sections);
    expect(rows.map((r) => r.heading)).toEqual(['Your ink · One', 'Highlight · One', 'Your ink · Three']);
    expect(filterRows(rows, 'ink').map((r) => r.heading)).toEqual(['Your ink · One', 'Your ink · Three']);

    // 5. A recall card made from b-a: its back shows that block's two strokes, read-only; a card from b-b shows none.
    const topic = { topic: { slug: 'fuo', title: 'FUO' }, blocks: BLOCKS, questions: [], cards: [], trust: { book: { shortLabel: 'H21' } } } as unknown as TopicRead;
    const view = sourceOf(topic, { source: { kind: 'block', id: 'b-a' } })!;
    expect(view.block).toBe('b-a');
    expect(cardInk(lines, view.block)?.lines).toHaveLength(2);
    expect(cardInk(lines, sourceOf(topic, { source: { kind: 'block', id: 'b-b' } })!.block)).toBeNull();

    // 6. The Library: the note's row shows a pen and 2 (two parts carry her ink); a note she never opened is not asked.
    const asked: string[] = [];
    const counts = createInkCounts(async (slug) => {
      asked.push(slug);
      return inkCountOf({ blocks: inkSpots(lines).map((s) => ({ block: s.block, section: '', strokes: 1, dimmed: 0, margin: 0 })) });
    });
    counts.ask(asksFor([{ slug: 'fuo', state: 'continue' }, { slug: 'ie', state: 'new' }]));
    await new Promise((r) => setTimeout(r, 0));
    expect(asked).toEqual(['fuo']);
    expect(counts.known('fuo')).toBe(2);

    // 7. Today stays clean: nothing on Today reads or draws ink.
    for (const { file, text } of sources(join(__dirname, '../../today'))) expect(`${file}: ${/reader\/ink|InkPreview|InkPainter|PenGlyph|\.ink\./.test(text)}`).toBe(`${file}: false`);
  });
});
