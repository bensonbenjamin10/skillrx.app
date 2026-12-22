import { BREAKPOINTS, GUTTER, layoutClassFor, MAX_WIDTH, TABLET_MIN_SIDE, type Layout } from './layout';

/**
 * The note reader's frame (boards ReaderSide, ReaderUpright, ReaderUltraSide, ReaderWeb; ADR-0035 §5): one column of
 * words, 672 wide on tablets and the web however the window is held; where the window has room, a margin to its right
 * for what belongs beside the words (a mnemonic, a question's further explanation, pen notes); the section list on the
 * left where it fits as well as the margin; and the panel on the right for Ask Rx and My marks. On phones the note takes
 * the whole width between its gutters, where the margin marks stand.
 *
 * With a margin the words start near the left edge and stay there, whether or not anything stands in the margin; with
 * no room for one the column is centred. The note never changes width when a panel opens (board ReaderLayout, rule 3,
 * D-50): she must not lose her line. The column moves, and the list, then the margin, give way to the panel; where even
 * the panel at its drawn width does not fit beside the full column, it takes what is left.
 */
export interface ReaderLayout extends Layout {
  /** The section list's width now: 0 where there is no room, while an open panel needs its room, or while the doctor has put the list away. */
  sectionsWidth: number;
  /**
   * Whether this window has the section list beside the note (with no panel open, and unless the doctor has put it
   * away): what the list carries is then never drawn in the note too.
   */
  listBeside: boolean;
  /** The side panel's width (Ask Rx, My marks) where the window has room for one, whether or not it is open; 0: they open as a sheet or a docked card. */
  panelWidth: number;
  /** The margin's width beside the column, {@link READER_MARGIN}.gap from it: what stands beside the words is this wide. 0: no room for one now. */
  asideWidth: number;
  /** How far a table's rows run past the words on each side: to the screen's edges on a phone and on a tablet held upright, else a little. */
  tablePast: number;
  /** Where the column starts, from the window's left edge: the reader's top bar lines its title up with it (A21). */
  columnLeft: number;
  /**
   * What the top bar's one Contents button does in this window (board ReaderLayout, rule 4): `toggle`, it shows and
   * hides the list beside the note; `drawer`, it opens the list as a drawer over the note (ADR-0013: a tablet held
   * upright or too narrow for the list; and while an open panel has the list's room); `sheet`, the phone's reader, also
   * on its side (a window under 600 tall): the list rises over the note as the one bottom sheet (ADR-0035).
   */
  contents: 'toggle' | 'drawer' | 'sheet';
  /** `contents` is `drawer`. */
  contentsDrawer: boolean;
  /**
   * The top bar's title and progress line: they follow the column, but never run under the bar's buttons (back on
   * the left; the pen, Listen, Contents and Aa on the right).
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
export const READER_BAR = { pad: 16, button: 44, gap: 4 } as const;

/** Where the top bar's title column sits: the reading column, kept clear of the buttons on either side. */
function readerBar(width: number, columnLeft: number, contentWidth: number): { barLeft: number; barWidth: number } {
  const { pad, button, gap } = READER_BAR;
  const leftEdge = pad + button + gap;
  // The pen, Listen, Contents and Aa.
  const rightEdge = width - pad - (button + gap) * 4;
  const barLeft = Math.max(columnLeft, leftEdge);
  return { barLeft, barWidth: Math.max(0, Math.min(columnLeft + contentWidth, rightEdge) - barLeft) };
}

export const READER_ASIDES = {
  /** The section list's width. */
  sections: { tablet: 220, desktop: 280 },
  /** Ask Rx beside the note: its panel's width as drawn, the least it is given (narrower, it opens as the sheet), and the docked card's width. */
  rx: 440,
  rxMin: 336,
  rxDock: 640,
} as const;

/**
 * The margin beside the words (boards ReaderSide, ReaderUltraSide, ReaderUltraUpright, ReaderWeb). `lead`: where the
 * words start from the window's edge (they clear the back button over them) or from the section list; `gap`: between the
 * words and the margin, clear of a question's band, which runs 20 past them; `min`, `max`: how wide what stands in it may
 * be; `edge`: the room kept at the window's edge.
 */
export const READER_MARGIN = { lead: { edge: 72, list: 48 }, gap: 52, min: 224, max: 440, edge: 32 } as const;

/** Where the words start in the room beside the list and the panel, and the margin's width; null: no room for a margin. What is left over once the margin is at its widest goes to both sides. */
function marginIn(room: number, column: number, list: boolean): { lead: number; width: number } | null {
  const lead = READER_MARGIN.lead[list ? 'list' : 'edge'];
  const left = room - lead - column - READER_MARGIN.gap - READER_MARGIN.edge;
  if (left < READER_MARGIN.min) return null;
  const width = Math.min(left, READER_MARGIN.max);
  return { lead: lead + Math.floor((left - width) / 2), width };
}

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
 * mid-word); on a phone a table of `rowsFrom` columns or more, or one whose words need more than the column, is drawn
 * as a row of lines per thing instead. `past`: how far its rows run past the words beside a margin.
 */
export const READER_TABLE = { rowsFrom: 3, past: 20 } as const;

/**
 * The reader's frame. `height` is the window's: held upright (taller than wide), a tablet or a browser window has no
 * section list or panel beside the note; Contents opens as a drawer and Ask Rx as a docked card (ADR-0013). 0: width
 * alone. `web`: only a device can be a phone on its side; a short browser window keeps its Contents. `listHidden`: the
 * doctor has put the list away with the bar's Contents button.
 */
export function readerLayoutFor(width: number, panelOpen = false, height = 0, web = true, listHidden = false): ReaderLayout {
  const layoutClass = layoutClassFor(width);
  const gutter = GUTTER[layoutClass];
  if (layoutClass === 'phone') {
    const contentWidth = Math.max(0, width - gutter * 2);
    return { layoutClass, gutter, sectionsWidth: 0, listBeside: false, panelWidth: 0, asideWidth: 0, contentWidth, tablePast: gutter, columnLeft: gutter, contents: 'sheet', contentsDrawer: false, barLeft: gutter, barWidth: contentWidth, rx: 'sheet', rxWidth: 0, marginLeft: gutter, marginRight: gutter };
  }
  const upright = height > width;
  const cap = MAX_WIDTH.reader[layoutClass]!;
  // What the full column leaves beside it: a panel is never given more, so the note keeps its width (rule 3).
  const beside = width - cap - gutter * 2;
  const panelWidth = upright || beside < READER_ASIDES.rxMin ? 0 : Math.min(READER_ASIDES.rx, beside);
  const open = panelOpen ? panelWidth : 0;
  // The list stands beside the note only where the margin fits too: the words' own margin comes before it.
  const list = READER_ASIDES.sections[layoutClass];
  const fits = (room: number) => !upright && marginIn(room - list, cap, true) !== null;
  const sectionsWidth = fits(width - open) && !listHidden ? list : 0;
  const room = width - open - sectionsWidth;
  const margin = marginIn(room, cap, sectionsWidth > 0);
  const contentWidth = Math.min(cap, Math.max(0, room - gutter * 2));
  const marginLeft = margin ? margin.lead : (room - contentWidth) / 2;
  const columnLeft = sectionsWidth + marginLeft;
  // A phone on its side (under 600 tall) keeps the phone's reader: Contents is the sheet (ADR-0013 §2, ADR-0035).
  const contents = !web && height > 0 && height < TABLET_MIN_SIDE ? 'sheet' : fits(width - open) ? 'toggle' : 'drawer';
  const rx = upright ? 'dock' : panelWidth > 0 ? 'panel' : 'sheet';
  return {
    layoutClass,
    gutter,
    sectionsWidth,
    listBeside: fits(width) && !listHidden,
    panelWidth,
    asideWidth: margin?.width ?? 0,
    contentWidth,
    tablePast: upright && !margin ? marginLeft : READER_TABLE.past,
    columnLeft,
    contents,
    contentsDrawer: contents === 'drawer',
    ...readerBar(width, columnLeft, contentWidth),
    rx,
    rxWidth: rx === 'dock' ? Math.min(READER_ASIDES.rxDock, width - gutter * 2) : 0,
    marginLeft,
    marginRight: room - marginLeft - contentWidth,
  };
}

/**
 * Whether a reader column `columnWidth` wide was drawn in the phone's layout class, from the column alone (R1-178 M1:
 * My marks lays an ink frame's words out again, and a frame records the column's width, not the window's). A phone's
 * column is its window less the gutters, so a column is a phone's only where the window it implies
 * is under the tablet breakpoint: up to 559 wide. A window 600 to 623 wide (a narrow split, a small phone on its side)
 * gives a column of 536 to 559 in the tablet's class, which this reads as a phone's: the frame's `device: 'tablet'`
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
