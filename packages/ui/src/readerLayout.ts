import { GUTTER, layoutClassFor, MAX_WIDTH, TABLET_MIN_SIDE, type Layout } from './layout';

/**
 * The note reader's frame (boards "Reader, tablet", "Reader, web" and ReaderLayout): a section list on the left and a
 * panel on the right (an explanation, or Ask Rx) when the window has room for them beside a comfortable column; on
 * phones and narrow tablets the note takes the whole width and explanations open as a bottom sheet. `markLane` is
 * room left of the column for the margin marks on phones (on wider windows the gutter holds them).
 *
 * No empty space is held for a panel that is not open (round 3, A3-10): with the panel closed the column is centred in
 * the room right of the section list. The note never changes width when a panel opens (board ReaderLayout, rule 3,
 * D-50): she must not lose her line. The column moves, and where the list, the full column and the panel do not all
 * fit, the list gives way and Contents opens it as a drawer over the note; where even the panel at its drawn width
 * does not fit beside the full column, the panel takes what is left.
 */
export interface ReaderLayout extends Layout {
  /** The section list's width now: 0 where there is no room, or while an open panel needs its room. */
  sectionsWidth: number;
  /** Whether this window has the section list beside the note at all (with no panel open): what the list carries is then never drawn in the note too. */
  listBeside: boolean;
  /** The panel's width where the window has room for one (whether or not it is open); 0: explanations open as a sheet. */
  panelWidth: number;
  markLane: number;
  /**
   * How wide a wide block (a table) may run, centred on the column: past the reading measure into the room between the
   * side panels, at most {@link READER_TABLE}.maxWidth. The column's own width on phones.
   */
  wideWidth: number;
  /** Where the column starts, from the window's left edge: the reader's top bar lines its title up with it (A21). */
  columnLeft: number;
  /**
   * Contents opens from the top bar as a drawer over the note (ADR-0013): on a tablet or the web wherever the section
   * list is not beside the column (a tablet held upright, or one too narrow for it). Phones keep their own reader,
   * also on their side (a window under 600 tall).
   */
  contentsDrawer: boolean;
  /**
   * The top bar's title and progress line: they follow the column, but never run under the bar's buttons (close on
   * the left; Aa, and Contents where it is a drawer, on the right).
   */
  barLeft: number;
  barWidth: number;
  /**
   * How Ask Rx opens in this window (boards "Ask Rx, richer"): the one `Sheet` on a phone and wherever a side panel has
   * no room; the side panel ({@link READER_ASIDES}.rx wide) on a tablet on its side and the web; held upright, a card
   * docked under the note, with no scrim, so the note stays in view above it.
   */
  rx: 'sheet' | 'panel' | 'dock';
  /** The docked card's width where `rx` is `dock`; 0 otherwise. */
  rxWidth: number;
}

/** The reader's top bar on tablet and web: its side padding, a button, and the gap between its parts. */
export const READER_BAR = { pad: 20, button: 44, gap: 12 } as const;

/** Where the top bar's title column sits: the reading column, kept clear of the buttons on either side. */
function readerBar(width: number, columnLeft: number, contentWidth: number, contentsDrawer: boolean): { barLeft: number; barWidth: number } {
  const { pad, button, gap } = READER_BAR;
  const leftEdge = pad + button + gap;
  const rightEdge = width - pad - button - gap - (contentsDrawer ? button + gap : 0);
  const barLeft = Math.max(columnLeft, leftEdge);
  return { barLeft, barWidth: Math.max(0, Math.min(columnLeft + contentWidth, rightEdge) - barLeft) };
}

export const READER_ASIDES = {
  tablet: { sections: 220, panel: 330 },
  desktop: { sections: 280, panel: 380 },
  /** Narrower than this, a tablet has no section list beside the note. */
  minWidthForSections: 1000,
  /** The narrowest an explanation's panel is drawn: where the full column leaves less beside it, explanations open as the sheet. */
  panelLeast: 300,
  /** Ask Rx beside the note: its panel's width as drawn, the narrowest window that gets it, and the docked card's width. */
  rx: 440,
  minWidthForRx: 1000,
  rxDock: 640,
} as const;

/**
 * The one pill that may float over the foot of the note, centred on its column (board ReaderMeetings; Decision Log
 * D-50, D-63): the selection's actions now, the way back from a link later, one at a time. `rest`: its clearance from
 * the screen's bottom edge when nothing is docked under the note, never less than `overSlot` above the safe area;
 * `overSlot`: its clearance above what is docked there (Rx's strip, a docked card, the player). `noteEnd`: the room the
 * note keeps under its last line (rest + the pill's 52 + overSlot), so any line can be scrolled clear of the pill.
 */
export const READER_PILL = { rest: 30, overSlot: 12, noteEnd: 94 } as const;

/** How far above the foot of the note's view the reader's pill rests. `docked`: something is docked under the note; `inset`: the safe area under the reader. */
export const readerPillBottom = (docked: boolean, inset: number): number => (docked ? READER_PILL.overSlot : Math.max(READER_PILL.rest - inset, READER_PILL.overSlot));

/**
 * A note's table (rounds 2 and 3, A15): its columns are sized by their words in the reader (no word is broken
 * mid-word); on a phone a table of `cardsFrom` columns or more, or one whose words need more than the column, is drawn
 * as one card per row instead. On tablet and web a table may run wider than the reading measure, up to `maxWidth`.
 */
export const READER_TABLE = { cardsFrom: 3, maxWidth: { tablet: 760, desktop: 900 } } as const;

/**
 * The reader's frame. `height` is the window's: held upright (taller than wide), a tablet or a browser window keeps the
 * note's full column, with no section list or panel beside it; Contents opens as a drawer and explanations as the sheet
 * (ADR-0013, device test 12 Dec: the section list took a fifth of an upright Galaxy Tab S9 Ultra). 0: width alone.
 * `web`: only a device can be a phone on its side; a short browser window keeps its Contents.
 */
export function readerLayoutFor(width: number, panelOpen: boolean | 'rx' = false, height = 0, web = true): ReaderLayout {
  const layoutClass = layoutClassFor(width);
  const gutter = GUTTER[layoutClass];
  if (layoutClass === 'phone') {
    const contentWidth = Math.max(0, width - gutter * 2 - 14);
    return { layoutClass, gutter, markLane: 14, sectionsWidth: 0, listBeside: false, panelWidth: 0, asideWidth: 0, contentWidth, wideWidth: contentWidth, columnLeft: gutter + 14, contentsDrawer: false, barLeft: gutter + 14, barWidth: contentWidth, rx: 'sheet', rxWidth: 0 };
  }
  if (height > width) {
    const cap = MAX_WIDTH.reader[layoutClass]!;
    const available = Math.max(0, width - gutter * 2);
    const contentWidth = Math.min(cap, available);
    const wideWidth = Math.max(contentWidth, Math.min(READER_TABLE.maxWidth[layoutClass], available));
    const columnLeft = gutter + (available - contentWidth) / 2;
    return { layoutClass, gutter, markLane: 0, sectionsWidth: 0, listBeside: false, panelWidth: 0, asideWidth: 0, contentWidth, wideWidth, columnLeft, contentsDrawer: true, ...readerBar(width, columnLeft, contentWidth, true), rx: 'dock', rxWidth: Math.min(READER_ASIDES.rxDock, available) };
  }
  const sizes = READER_ASIDES[layoutClass];
  const cap = MAX_WIDTH.reader[layoutClass]!;
  // What the full column leaves beside it: a panel is never given more, so the note keeps its width (rule 3).
  const beside = width - cap - gutter * 2;
  const rx = layoutClass === 'desktop' || width >= READER_ASIDES.minWidthForRx ? 'panel' : 'sheet';
  // Ask Rx's panel is wider than the explanation's; a window with no room for it opens Ask Rx as the sheet instead.
  const rxOpen = panelOpen === 'rx' && rx === 'panel';
  // From 1000 to 1103 wide a tablet's Ask Rx panel is what is left (336 to 439): the panel gives way, never the note.
  const panelWidth = rxOpen ? Math.min(READER_ASIDES.rx, beside) : beside >= READER_ASIDES.panelLeast ? Math.min(sizes.panel, beside) : 0;
  const open = (panelOpen === true || rxOpen) && panelWidth > 0;
  const roomForSections = layoutClass === 'desktop' || width >= READER_ASIDES.minWidthForSections;
  // The list stays beside an open panel only where all three fit (the web from 1420 wide with an explanation, from
  // 1480 with Ask Rx; no tablet); otherwise it gives way until the panel closes.
  const sectionsWidth = roomForSections && (!open || sizes.sections + panelWidth <= beside) ? sizes.sections : 0;
  const available = Math.max(0, width - sectionsWidth - (open ? panelWidth : 0) - gutter * 2);
  const contentWidth = Math.min(cap, available);
  const columnLeft = sectionsWidth + gutter + Math.max(0, (available - contentWidth) / 2);
  // A phone on its side (under 600 tall) keeps the phone's reader: no Contents drawer (ADR-0013 §2).
  const contentsDrawer = sectionsWidth === 0 && !(!web && height > 0 && height < TABLET_MIN_SIDE);
  const wideWidth = Math.max(contentWidth, Math.min(READER_TABLE.maxWidth[layoutClass], available));
  return { layoutClass, gutter, markLane: 0, sectionsWidth, listBeside: roomForSections, panelWidth, asideWidth: 0, contentWidth, columnLeft, wideWidth, contentsDrawer, ...readerBar(width, columnLeft, contentWidth, contentsDrawer), rx, rxWidth: 0 };
}
