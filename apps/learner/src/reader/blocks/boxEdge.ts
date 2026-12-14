import type { Block } from '@skillrx/contracts';

/**
 * Where a block of the note stands on a phone (board ReaderLayout, rules 1 and 2). `words`: on the note's line, the
 * mark lane free beside it. `edge`: it has an edge of its own (a card, a frame), so it runs into the lane. `label`:
 * an edged box that opens with a label line, which carries its margin mark. `self`: a picture or a video, which
 * places itself (`usePictureWidth`). Every block type of the schema is named here: a new one does not compile until
 * it is placed.
 */
type Place = 'words' | 'edge' | 'label' | 'self';
const PLACE: Record<Block['type'], Place> = {
  heading: 'words',
  text: 'words',
  list: 'words',
  pearl: 'label',
  trap: 'label',
  india: 'label',
  mnemonic: 'label',
  summary: 'label',
  case: 'label',
  algorithm: 'label',
  table: 'edge',
  question: 'edge',
  'active-lesson': 'edge',
  image: 'self',
  'labelled-image': 'self',
  video: 'self',
  'media-slot': 'words',
};

/**
 * How far a block moves into the mark lane (rule 1). On a phone anything with an edge runs from margin to margin (20
 * to 370 at 390 wide) and only words start on the note's line (34): a box fills the lane where the tick and the dot
 * sit beside plain text. 0 on a tablet and the web (no lane there: the gutter holds the marks), and for a block that
 * is only words. Pure.
 */
export const edgeShift = (blockType: Block['type'], lane: number): number => (PLACE[blockType] === 'edge' || PLACE[blockType] === 'label' ? lane : 0);

/** Whether a box's margin mark is drawn inside it, at the right end of its label line (rule 2): only where the box fills the lane. */
export const markInBox = (blockType: Block['type'], lane: number): boolean => lane > 0 && PLACE[blockType] === 'label';

/**
 * A box's side padding where it fills the lane, so its words stay on the note's line: the lane less the box's own
 * `border` on that side. `undefined` on a tablet and the web: the box keeps its own padding there. Pure.
 */
export const boxPad = (lane: number, border = 0): number | undefined => (lane > 0 ? Math.max(0, lane - border) : undefined);

/**
 * What a grid table's first column lacks to put its words on the note's line where its frame fills the lane: the lane
 * less the frame's `border` and the cell's own side `pad`. 0 on a tablet and the web. Pure.
 */
export const firstColumnShort = (lane: number, border: number, pad: number): number => (lane > 0 ? Math.max(0, lane - border - pad) : 0);
