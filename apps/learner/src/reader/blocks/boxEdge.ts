/** The blocks of a note that have an edge of their own: a box, a card, a rule, a table's frame. Pictures and videos place themselves (`usePictureWidth`). */
const EDGED: ReadonlySet<string> = new Set(['pearl', 'trap', 'india', 'mnemonic', 'summary', 'table', 'case', 'algorithm', 'question', 'active-lesson']);
/** The boxes that open with a label line: on a phone the margin mark sits at the right end of that line (rule 2). */
const LABELLED: ReadonlySet<string> = new Set(['pearl', 'trap', 'india', 'mnemonic', 'summary', 'case', 'algorithm']);

/**
 * How far a block moves into the mark lane (board ReaderLayout, rule 1). On a phone anything with an edge runs from
 * margin to margin (20 to 370 at 390 wide) and only words start on the note's line (34): a box fills the lane where
 * the tick and the dot sit beside plain text. 0 on a tablet and the web (no lane there: the gutter holds the marks),
 * and for a block that is only words. Pure.
 */
export const edgeShift = (blockType: string, lane: number): number => (EDGED.has(blockType) ? lane : 0);

/** Whether a box's margin mark is drawn inside it, at the right end of its label line: only where the box fills the lane. */
export const markInBox = (blockType: string, lane: number): boolean => lane > 0 && LABELLED.has(blockType);

/**
 * A box's side padding where it fills the lane, so its words stay on the note's line: the lane less the box's own
 * `border` on that side. `undefined` on a tablet and the web: the box keeps its own padding there. Pure.
 */
export const boxPad = (lane: number, border = 0): number | undefined => (lane > 0 ? Math.max(0, lane - border) : undefined);
