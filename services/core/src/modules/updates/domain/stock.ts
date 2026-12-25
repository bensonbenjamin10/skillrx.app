import type { Layer, Scene, UpdateKind } from '@skillrx/contracts';

/**
 * A plain drawing for each kind of update, in the mock-up's colours: used when the engine's own drawing for the top
 * picture is not good enough to keep. Drawn by hand, so an update never opens on an empty picture.
 */
const base = (alt: string, layers: Layer[]): Scene => ({ w: 340, h: 190, ground: 'tealTint', alt, layers });

const pages: Layer = {
  id: 'pages',
  shapes: [
    { kind: 'rect', x: 118, y: 34, w: 112, h: 136, r: 10, fill: 'tealSoft' },
    { kind: 'rect', x: 108, y: 24, w: 112, h: 136, r: 10, fill: 'paper', stroke: 'teal', width: 3 },
    { kind: 'path', d: 'M126 52 H176 M126 74 H200 M126 92 H200 M126 110 H188', stroke: 'tealSoft', width: 6 },
  ],
};
const tick: Layer = {
  id: 'tick',
  shapes: [
    { kind: 'ellipse', cx: 214, cy: 142, rx: 25, ry: 25, fill: 'teal' },
    { kind: 'path', d: 'M203 143 L211 151 L226 134', stroke: 'paper', width: 5 },
  ],
};

/** What stands in a film's scene that could not be drawn: it says nothing of its own, whatever the scene's words are. */
export const NEUTRAL: { w: number; h: number; layers: Layer[] } = { w: 340, h: 190, layers: [pages] };

export const STOCK_HEROES: Record<UpdateKind, Scene> = {
  guideline: base('Drawing: a guideline page with a tick', [pages, tick]),
  trial: base('Drawing: two groups followed over time, one line staying higher than the other', [
    { id: 'axes', shapes: [{ kind: 'path', d: 'M70 28 V158 H280', stroke: 'ink', width: 3 }] },
    { id: 'lines', shapes: [{ kind: 'path', d: 'M72 40 H104 V52 H140 V62 H184 V72 H226 V80 H274', stroke: 'teal', width: 6 }, { kind: 'path', d: 'M72 40 H92 V70 H124 V94 H160 V114 H206 V130 H274', stroke: 'gold', width: 6 }] },
  ]),
  approval: base('Drawing: a medicine vial and a syringe', [
    { id: 'vial', shapes: [{ kind: 'rect', x: 104, y: 30, w: 52, h: 18, r: 5, fill: 'grey' }, { kind: 'rect', x: 110, y: 48, w: 40, h: 14, fill: 'paper', stroke: 'teal', width: 3 }, { kind: 'rect', x: 94, y: 62, w: 72, h: 100, r: 12, fill: 'paper', stroke: 'teal', width: 3 }, { kind: 'rect', x: 97, y: 112, w: 66, h: 47, r: 10, fill: 'tealSoft' }, { kind: 'rect', x: 97, y: 84, w: 66, h: 22, fill: 'tealWash' }] },
    { id: 'syringe', shapes: [{ kind: 'path', d: 'M216 30 H244 M230 30 V52', stroke: 'ink', width: 5 }, { kind: 'rect', x: 215, y: 52, w: 30, h: 76, r: 5, fill: 'paper', stroke: 'ink', width: 3 }, { kind: 'rect', x: 218, y: 82, w: 24, h: 43, fill: 'gold' }, { kind: 'path', d: 'M230 128 V164', stroke: 'ink', width: 3 }] },
  ]),
};
