import { BREAKPOINTS, GUTTER, layoutClassFor, MAX_WIDTH, TABLET_MIN_SIDE, type Layout } from './layout';

/**
 * The note reader's frame (boards "Reader, tablet", "Reader, web" and ReaderLayout): a section list on the left and a
 * panel on the right (an explanation, or Ask Rx) when the window has room for them beside a comfortable column; on
 * phones and narrow tablets the note takes the whole width and explanations open as a bottom sheet. `markLane` is
 * room left of the column for the margin marks on phones (on wider windows the gutter holds them).
 *
 * No empty space is held for a panel that is not open (round 3, A3-10): with the panel closed the column is centred in
 * the room right of the section list. The note never changes width when a panel opens (board ReaderLayout, rule 3,
 * D-50): she must not lose her line. The column moves, and where the list, the full column and the panel do not all
 * fit, the list gives way and Contents opens it as a drawer over the note; where even Ask Rx's panel at its drawn
 * width does not fit beside the full column, the panel takes what is left.
 */
export interface ReaderLayout extends Layout {
  /** The section list's width now: 0 where there is no room, while an open panel needs its room, or while the doctor has put the list away. */
  sectionsWidth: number;
  /**
   * Whether this window has the section list beside the note (with no panel open, and unless the doctor has put it
   * away): what the list carries is then never drawn in the note too.
   */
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
   * What the top bar's one Contents button does in this window (board ReaderLayout, rule 4): `toggle`, it shows and
   * hides the list beside the note; `drawer`, it opens the list as a drawer over the note (ADR-0013: a tablet held
   * upright or too narrow for the list; and while an open panel has the list's room); `none`, there is no button:
   * phones keep their own reader, also on their side (a window under 600 tall).
   */
  contents: 'toggle' | 'drawer' | 'none';
  /** `contents` is `drawer`. */
  contentsDrawer: boolean;
  /**
   * The top bar's title and progress line: they follow the column, but never run under the bar's buttons (close on
   * the left; Listen, Contents where there is one, and Aa on the right; board ReaderBarSizes: the column stops 12 short
   * of them).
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
  /**
   * The room beside the column inside the note's view (its scroll content, between the section list and an open panel):
   * from the view's left edge to the column, and from the column to the view's right edge. Margin notes (pen margin
   * boards, D-86) stand here where they fit, and fold into a tab where they do not; the pen writes here on a tablet.
   */
  marginLeft: number;
  marginRight: number;
}

/** The reader's top bar on tablet and web: its side padding, a button, and the gap between its parts. */
export const READER_BAR = { pad: 20, button: 44, gap: 12 } as const;

/** Where the top bar's title column sits: the reading column, kept clear of the buttons on either side. */
function readerBar(width: number, columnLeft: number, contentWidth: number, contents: boolean): { barLeft: number; barWidth: number } {
  const { pad, button, gap } = READER_BAR;
  const leftEdge = pad + button + gap;
  // Aa and Listen always; Contents where there is one (R1-161 review U1).
  const rightEdge = width - pad - (button + gap) * (contents ? 3 : 2);
  const barLeft = Math.max(columnLeft, leftEdge);
  return { barLeft, barWidth: Math.max(0, Math.min(columnLeft + contentWidth, rightEdge) - barLeft) };
}

export const READER_ASIDES = {
  tablet: { sections: 220, panel: 330 },
  desktop: { sections: 280, panel: 380 },
  /**
   * Narrower than this, a tablet has nothing beside the note: no section list, and an explanation and Ask Rx open as the
   * sheet. One line for the list and every panel (design pass on PR 145); the web has them at every width.
   */
  minWidth: 1000,
  /** Ask Rx beside the note: its panel's width as drawn, and the docked card's width. */
  rx: 440,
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
 * What a moving length of the reader's frame (`useReaderMoved`) does when its value or the frame changes: `move` (a panel
 * opened or closed, or the list was shown or put away, and the length changed, with no cut), `arrive` (a movement to
 * this value is still running: it goes on), or `set` (anything else: it stands at its value at once). Pure.
 */
export function readerMoveStep(was: { to: number; panel: string }, now: { to: number; panel: string }, cut: boolean, running: boolean): 'move' | 'arrive' | 'set' {
  if (!cut && was.panel !== now.panel && was.to !== now.to) return 'move';
  if (running && was.to === now.to && !cut) return 'arrive';
  return 'set';
}

/** Whether a moving length is drawn as the plain number now (at rest), not as the animated value (R1-176). Pure. */
export const readerMoveRests = (step: 'move' | 'arrive' | 'set', moving: boolean): boolean => step === 'set' && !moving;

/**
 * How the note's view meets the docked top (the pen's bar) as it comes, changes height or goes (R1-176 review H1).
 * `room`: how much of the view's top may go under it as it comes, so the words below stay where they are (R1-167 L7):
 * opened by a pen on the note, the room above her pen; opened by a button, 0 (the note is pushed down, nothing goes
 * under). `shifted`: how far the note has been scrolled for it so far. As it goes, that scroll is undone, so the note
 * ends where it was. `y`: where the note scrolls to (null: it stays); never above the top. Pure.
 */
export function topShift(was: number | null, height: number, scrolled: number, room: number, shifted: number): { y: number | null; shifted: number } {
  if (was === null || height === was) return { y: null, shifted };
  const d = height - was;
  const by = d > 0 ? Math.min(d, Math.max(0, room - shifted)) : -Math.min(-d, shifted);
  if (!by) return { y: null, shifted };
  const y = Math.max(0, scrolled + by);
  // Never more than the top's height: with it gone, nothing is left shifted (she may have scrolled up meanwhile).
  return { y, shifted: Math.min(height, Math.max(0, shifted + (y - scrolled))) };
}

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
 * `web`: only a device can be a phone on its side; a short browser window keeps its Contents. `listHidden`: the doctor
 * has put the list away with the bar's Contents button; the note is then centred in the window.
 */
export function readerLayoutFor(width: number, panelOpen: boolean | 'rx' = false, height = 0, web = true, listHidden = false): ReaderLayout {
  const layoutClass = layoutClassFor(width);
  const gutter = GUTTER[layoutClass];
  if (layoutClass === 'phone') {
    const contentWidth = Math.max(0, width - gutter * 2 - 14);
    return { layoutClass, gutter, markLane: 14, sectionsWidth: 0, listBeside: false, panelWidth: 0, asideWidth: 0, contentWidth, wideWidth: contentWidth, columnLeft: gutter + 14, contents: 'none', contentsDrawer: false, barLeft: gutter + 14, barWidth: contentWidth, rx: 'sheet', rxWidth: 0, marginLeft: gutter + 14, marginRight: gutter };
  }
  // In the apps a tablet reads at the tablet's measure however it is held, split or zoomed (R1-167 device check and its
  // review, M1 and M2): a Galaxy Tab S9 Ultra on its side is 1,690 wide (desktop by width) and was given 680, upright
  // 600, and with a smaller Screen zoom (or in DeX, or a desktop window) an upright window passes 1,200 too. So every
  // line moved when the window changed and the ink she had just written went into a card. One measure, and one widest
  // table, keep the lines and her ink over them. The web keeps 680 (and 900 for a table) from 1,200 wide: it writes no ink.
  const cap = MAX_WIDTH.reader[web ? layoutClass : 'tablet']!;
  const tableMax = READER_TABLE.maxWidth[web ? layoutClass : 'tablet'];
  if (height > width) {
    const available = Math.max(0, width - gutter * 2);
    const contentWidth = Math.min(cap, available);
    const wideWidth = Math.max(contentWidth, Math.min(tableMax, available));
    const columnLeft = gutter + (available - contentWidth) / 2;
    return { layoutClass, gutter, markLane: 0, sectionsWidth: 0, listBeside: false, panelWidth: 0, asideWidth: 0, contentWidth, wideWidth, columnLeft, contents: 'drawer', contentsDrawer: true, ...readerBar(width, columnLeft, contentWidth, true), rx: 'dock', rxWidth: Math.min(READER_ASIDES.rxDock, available), marginLeft: columnLeft, marginRight: width - columnLeft - contentWidth };
  }
  const sizes = READER_ASIDES[layoutClass];
  // What the full column leaves beside it: a panel is never given more, so the note keeps its width (rule 3).
  const beside = width - cap - gutter * 2;
  // One line for the list and every panel: a window with nothing beside the note opens explanations and Ask Rx as the sheet.
  const asides = layoutClass === 'desktop' || width >= READER_ASIDES.minWidth;
  const rx = asides ? 'panel' : 'sheet';
  const rxOpen = panelOpen === 'rx' && asides;
  // An explanation's panel is always as drawn: it fits beside the full column wherever there are panels. Ask Rx's is
  // wider: from 1000 to 1103 wide a tablet's is what is left (336 to 439). The panel gives way, never the note.
  const panelWidth = !asides ? 0 : rxOpen ? Math.min(READER_ASIDES.rx, beside) : sizes.panel;
  const open = (panelOpen === true || rxOpen) && panelWidth > 0;
  // The list stays beside an open panel only where all three fit (the web from 1420 wide with an explanation, from
  // 1480 with Ask Rx; no tablet); otherwise it gives way until the panel closes.
  const room = asides && (!open || sizes.sections + panelWidth <= beside);
  const sectionsWidth = room && !listHidden ? sizes.sections : 0;
  const available = Math.max(0, width - sectionsWidth - (open ? panelWidth : 0) - gutter * 2);
  const contentWidth = Math.min(cap, available);
  const columnLeft = sectionsWidth + gutter + Math.max(0, (available - contentWidth) / 2);
  // A phone on its side (under 600 tall) keeps the phone's reader: no Contents (ADR-0013 §2).
  const contents = !web && height > 0 && height < TABLET_MIN_SIDE ? 'none' : room ? 'toggle' : 'drawer';
  const wideWidth = Math.max(contentWidth, Math.min(tableMax, available));
  return { layoutClass, gutter, markLane: 0, sectionsWidth, listBeside: asides && !listHidden, panelWidth, asideWidth: 0, contentWidth, columnLeft, wideWidth, contents, contentsDrawer: contents === 'drawer', ...readerBar(width, columnLeft, contentWidth, contents !== 'none'), rx, rxWidth: 0, marginLeft: columnLeft - sectionsWidth, marginRight: width - (open ? panelWidth : 0) - columnLeft - contentWidth };
}

/**
 * Whether a reader column `columnWidth` wide was drawn in the phone's layout class, from the column alone (R1-178 M1:
 * My marks lays an ink frame's words out again, and a frame records the column's width, not the window's). A phone's
 * column is its window less the gutters and the mark lane, so a column is a phone's only where the window it implies
 * is under the tablet breakpoint: up to 545 wide. A window 600 to 609 wide (a narrow split, a small phone on its side)
 * gives a column of 536 to 545 in the tablet's class, which this reads as a phone's: the frame's `device: 'tablet'`
 * (the reader had Contents, so it was never the phone's class) settles those it can.
 */
export function readerColumnIsPhone(columnWidth: number): boolean {
  const probe = BREAKPOINTS.tablet - 1;
  return layoutClassFor(columnWidth + probe - readerLayoutFor(probe).contentWidth) === 'phone';
}

/**
 * The width a side slot's held view (the section list, a panel) is laid out at, as a number (R1-176 follow-up, Benson's
 * Tab S9: `READER_SLOT_WIDTH` logged the 280-wide list's held view at 1691, the window). At rest, and while the slot
 * opens or closes, it is the width it was given open (`held`), so nothing in it is laid out again on the way. While one
 * panel takes another's place and the slot still moves from a wider one, it is the widest the slot is in that move, so
 * it fills the slot. Never a share of the slot: the held view's old `minWidth: '100%'` was resolved against the window
 * on Android, and the list stood against the slot's inner edge with its left part cut off. Pure.
 */
export function sideHeldWidth(held: number, move: { from: number; to: number }, moving: boolean): number {
  if (!moving) return held;
  // Opening or closing (one end is 0): the held width. A swap: the wider of the two widths, as the slot is at its start.
  return move.from > 0 && move.to > 0 ? Math.max(held, move.from, move.to) : held;
}
