/** The ink engine (R1-166): pure TypeScript, no React and no platform, shared by the painters and (part 2) the pen. */
export { BOX_UNIT, PX_UNIT, boundsOf, decodeInk, type InkLine } from './decode';
export { INK_WIDTH_SLACK_PX, canvasFor, fitInk, fitsAsWritten, inkExtent, placeLine, placeMargin, showAs, sortInk, writtenWidth, type InkExtent, type InkHere, type InkShow, type PlacedLine, type SortedInk } from './place';
export { inkPath } from './path';
export { simplify, smooth } from './simplify';
