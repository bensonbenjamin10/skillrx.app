import { encodeInkPoints, type Block } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { decodeInk } from '../ink/engine';
import { BLOCKS, TABLET, TABLET_HERE, WEB_HERE, stroke } from '../ink/testInk';
import { inkRowView } from './inkRowView';
import { pageRuns } from './pageRuns';

const phoneColumn = (w: number) => w < 546;
const block = (id: string) => BLOCKS.find((b) => b.id === id);
const IOS = { ...TABLET, id: '44444444-4444-4444-8444-444444444444', platform: 'ios' as const };
const BIG = { ...TABLET, id: '66666666-6666-4666-8666-666666666666', textScale: 1.3 };
const lines = (...s: ReturnType<typeof stroke>[]) => decodeInk(s, [TABLET, IOS, BIG]).lines;

/** Which view an ink row takes (R1-178 review L7): a crop, a picture, her ink alone, and changed ink in each. */
describe('an ink row chooses how to show her ink', () => {
  it('a paragraph laid out here as she saw it: a crop of its words, with her ink on them', () => {
    const v = inkRowView(lines(stroke()), block('b-a'), false, TABLET_HERE, phoneColumn);
    expect(v).toMatchObject({ kind: 'crop', margin: false, asPage: true, rest: [] });
    expect(v?.kind === 'crop' && v.strokes.length).toBe(1);
  });

  it('words this device would not lay out as she saw them (the web, her other device, another text size): her ink alone (review M3)', () => {
    expect(inkRowView(lines(stroke()), block('b-a'), false, WEB_HERE, phoneColumn)?.kind).toBe('alone');
    expect(inkRowView(lines(stroke({ frame: IOS.id })), block('b-a'), false, TABLET_HERE, phoneColumn)?.kind).toBe('alone');
    expect(inkRowView(lines(stroke({ frame: BIG.id })), block('b-a'), false, TABLET_HERE, phoneColumn)?.kind).toBe('alone');
    // The column's width now does not matter: the crop lays the words out at the width she wrote at.
    expect(inkRowView(lines(stroke()), block('b-a'), false, { ...TABLET_HERE, columnWidth: 600 }, phoneColumn)?.kind).toBe('crop');
  });

  it('ink from another device on the same block is shown alone under the crop, not dropped (review L2)', () => {
    const v = inkRowView(lines(stroke(), stroke(), stroke({ frame: IOS.id })), block('b-a'), false, TABLET_HERE, phoneColumn);
    expect(v?.kind).toBe('crop');
    expect(v?.kind === 'crop' && v.strokes.length).toBe(2);
    expect(v?.rest.map((l) => l.frame.id)).toEqual([IOS.id]);
  });

  it('a picture: cropped round her ink; a list or a table, or a block the note no longer has: her ink alone', () => {
    const box = stroke({ block: 'b-photo', space: 'box' });
    expect(inkRowView(lines(box), block('b-photo'), false, TABLET_HERE, phoneColumn)?.kind).toBe('picture');
    expect(inkRowView(lines(stroke({ block: 'b-table' })), block('b-table'), false, TABLET_HERE, phoneColumn)?.kind).toBe('alone');
    expect(inkRowView(lines(stroke({ block: 'b-gone' })), undefined, false, TABLET_HERE, phoneColumn)?.kind).toBe('alone');
    expect(inkRowView([], block('b-a'), false, TABLET_HERE, phoneColumn)).toBeNull();
  });

  it('changed ink: a crop where the words lay out as she saw them (drawn dimmed), else her ink alone', () => {
    expect(inkRowView(lines(stroke({ fits: false })), block('b-a'), false, TABLET_HERE, phoneColumn)?.kind).toBe('crop');
    expect(inkRowView(lines(stroke({ fits: false, frame: IOS.id })), block('b-a'), false, TABLET_HERE, phoneColumn)?.kind).toBe('alone');
  });

  it('a margin note: the paragraph’s first lines beside it, on any device (it is placed by the column’s edge)', () => {
    const m = stroke({ side: 'right', points: encodeInkPoints([{ x: 10, y: 5 }, { x: 40, y: 20 }]) });
    expect(inkRowView(lines(m), block('b-a'), true, WEB_HERE, phoneColumn)).toMatchObject({ kind: 'crop', margin: true, asPage: false });
    expect(inkRowView(lines(m), block('b-a'), true, TABLET_HERE, phoneColumn)).toMatchObject({ kind: 'crop', margin: true, asPage: true });
  });
});

describe('the crop draws the runs the reader draws (review M2)', () => {
  const spans = [{ text: 'Fever with ' }, { text: 'a new murmur', concept: 'murmur' }, { text: ' — see ' }, { text: 'the echo', play: { block: 'v', from: 12 } }, { text: '.', bold: true, italic: true }] as unknown as (Block & { type: 'text' })['content'];
  it('a play link as its chip, a missed concept’s dot after it, the page ref at the end', () => {
    const runs = pageRuns(spans, { web: false, missed: (s) => s === 'murmur', pageRef: 'H21 p.134' });
    expect(runs.map((r) => r.face)).toEqual(['note', 'note', 'dot', 'note', 'chip', 'bold', 'ref']);
    expect(runs[4]!.text).toBe(' ► the echo ');
    expect(runs[2]!.text).toBe(' •');
    expect(runs[5]!.italic).toBe(true);
    expect(runs[6]!.text).toBe('  H21 p.134');
  });
  it('no dot for a concept not missed, no ref without a page; the web’s chip has no padding spaces', () => {
    const runs = pageRuns(spans, { web: true, missed: () => false, pageRef: null });
    expect(runs.map((r) => r.face)).toEqual(['note', 'note', 'note', 'chip', 'bold']);
    expect(runs[3]!.text).toBe('► the echo');
  });
});
