/**
 * THE layout seam (CLAUDE.md §3 rule 9). Every screen gets its layout class, gutters and content width from here,
 * through useLayout() and <Screen>. No screen measures the window or invents a width.
 */
export type LayoutClass = 'phone' | 'tablet' | 'desktop';

/** What a screen's main column holds; each kind has one width per layout class. */
export type ContentKind = 'feed' | 'form' | 'chat' | 'reader' | 'recall' | 'recallSplit';

export const BREAKPOINTS = { tablet: 600, desktop: 1200 } as const;
/** A tablet is a window at least this wide AND this tall (Medico's rule): a phone on its side stays a phone. */
export const TABLET_MIN_SIDE = 600;

export function layoutClassFor(width: number): LayoutClass {
  if (width >= BREAKPOINTS.desktop) return 'desktop';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'phone';
}

const GUTTER: Record<LayoutClass, number> = { phone: 20, tablet: 32, desktop: 40 };

/** Max content width. `null` = the full width between gutters. The reader keeps a comfortable measure. */
const MAX_WIDTH: Record<ContentKind, Record<LayoutClass, number | null>> = {
  feed: { phone: null, tablet: 760, desktop: 1160 },
  /** Every pre-Today step (welcome, sign-in, setup, first win) shares one column width per class (round 3, A3-05). */
  form: { phone: null, tablet: 520, desktop: 560 },
  /** Onboarding's setup steps: the same column as sign-in, so nothing jumps between steps. */
  chat: { phone: null, tablet: 520, desktop: 560 },
  reader: { phone: null, tablet: 600, desktop: 680 },
  /** Daily recall's card (boards "Recall", "Recall, web"): a centred card on tablet and web. */
  recall: { phone: null, tablet: 680, desktop: 680 },
  /** Daily recall on a wide tablet (board "Recall, tablet"): the card's column and the source block beside it. */
  recallSplit: { phone: null, tablet: 1084, desktop: 1100 },
};

/**
 * Where a form or a conversation starts on tablet and web: top-aligned, never centred, so a card that grows (an error, a
 * new row) grows downward and nothing above it moves. Phones start at the top. A tablet in portrait starts `portrait`
 * below the top of its area (96 with the scroll padding; round 2, A03); a tablet in landscape `landscape` (40 in all,
 * so a step's main action stays above the fold at 834 tall; A13); the web at 15% of the window's height, at most 120.
 */
export const FORM_TOP = { share: 0.15, max: 120, portrait: 72, landscape: 16 } as const;

export function formTopFor(width: number, height: number): number {
  const layoutClass = layoutClassFor(width);
  if (layoutClass === 'phone') return 0;
  if (layoutClass === 'tablet') return height >= width ? FORM_TOP.portrait : FORM_TOP.landscape;
  return Math.min(Math.round(height * FORM_TOP.share), FORM_TOP.max);
}

/** The side panel some wide screens show beside their column (sign-in on web). Desktop only. */
export const ASIDE_WIDTH = 480;

export interface Layout {
  layoutClass: LayoutClass;
  gutter: number;
  /** The width the content column actually gets, after gutters and the cap. */
  contentWidth: number;
  /** Width of the side panel; 0 unless the screen asked for one and the window is desktop. */
  asideWidth: number;
}

export function layoutFor(width: number, kind: ContentKind, aside = false): Layout {
  const layoutClass = layoutClassFor(width);
  const gutter = GUTTER[layoutClass];
  const asideWidth = aside && layoutClass === 'desktop' ? ASIDE_WIDTH : 0;
  const available = Math.max(0, width - asideWidth - gutter * 2);
  const cap = MAX_WIDTH[kind][layoutClass];
  return { layoutClass, gutter, asideWidth, contentWidth: cap === null ? available : Math.min(cap, available) };
}

/**
 * Whether a screen that asks for a card (`<Screen card>`) is drawn on one: from a tablet up; on the web a step beside
 * its dark side panel is framed by the panel instead (A3-17). Phones stay edge to edge.
 */
export function cardedFor(layout: Pick<Layout, 'layoutClass' | 'asideWidth'>): boolean {
  return layout.layoutClass === 'tablet' || (layout.layoutClass === 'desktop' && layout.asideWidth === 0);
}

/**
 * The note reader's frame (boards "Reader, tablet" and "Reader, web"): a section list on the left and the explanation
 * panel on the right when the window has room for them beside a comfortable column; on phones and narrow tablets the
 * note takes the whole width and explanations open as a bottom sheet. `markLane` is room left of the column for the
 * margin marks on phones (on wider windows the gutter holds them).
 *
 * Round 3 (A3-10, B3-01): no empty space is held for a panel that is not open. With the panel closed the column is
 * centred in the room right of the section list; when it opens the column moves left to make room, and on a tablet
 * the section list collapses to a rail that opens it again (round 4, B3-01; the web keeps both).
 */
export interface ReaderLayout extends Layout {
  /** The section list's width now: 0 where there is no room, or on a tablet while the panel is open. */
  sectionsWidth: number;
  /**
   * On a tablet with room for the section list, while the panel is open the list collapses to a rail this wide, with
   * one button that opens it over the column (round 4, B3-01). Only where the rail leaves the column its full measure
   * (from 1042 wide on a tablet); narrower, there is no rail and closing the panel brings the list back. 0 otherwise.
   */
  sectionsRail: number;
  /** How wide the section list is when opened from the rail (its usual width). 0 where there is no rail. */
  sectionsFlyout: number;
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
  /** Narrower than these, the tablet drops the section list, then the panel (the column keeps its measure). */
  minWidthForSections: 1000,
  /** The collapsed section list on a tablet while the panel is open (board "Main"). */
  rail: 48,
  minWidthForPanel: 900,
  /** Ask Rx beside the note: its panel's width, the narrowest window that gets it, and the docked card's width. */
  rx: 440,
  minWidthForRx: 1000,
  rxDock: 640,
  /** With Ask Rx open the web keeps its section list only where the column still has this much (from 1360 wide). */
  rxMinColumn: 560,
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
    return { layoutClass, gutter, markLane: 14, sectionsWidth: 0, sectionsRail: 0, sectionsFlyout: 0, panelWidth: 0, asideWidth: 0, contentWidth, wideWidth: contentWidth, columnLeft: gutter + 14, contentsDrawer: false, barLeft: gutter + 14, barWidth: contentWidth, rx: 'sheet', rxWidth: 0 };
  }
  if (height > width) {
    const cap = MAX_WIDTH.reader[layoutClass]!;
    const available = Math.max(0, width - gutter * 2);
    const contentWidth = Math.min(cap, available);
    const wideWidth = Math.max(contentWidth, Math.min(READER_TABLE.maxWidth[layoutClass], available));
    const columnLeft = gutter + (available - contentWidth) / 2;
    return { layoutClass, gutter, markLane: 0, sectionsWidth: 0, sectionsRail: 0, sectionsFlyout: 0, panelWidth: 0, asideWidth: 0, contentWidth, wideWidth, columnLeft, contentsDrawer: true, ...readerBar(width, columnLeft, contentWidth, true), rx: 'dock', rxWidth: Math.min(READER_ASIDES.rxDock, available) };
  }
  const sizes = READER_ASIDES[layoutClass];
  const rx = layoutClass === 'desktop' || width >= READER_ASIDES.minWidthForRx ? 'panel' : 'sheet';
  // Ask Rx's panel is wider than the explanation's; a window with no room for it opens Ask Rx as the sheet instead.
  const rxOpen = panelOpen === 'rx' && rx === 'panel';
  const panelWidth = rxOpen ? READER_ASIDES.rx : layoutClass === 'desktop' || width >= READER_ASIDES.minWidthForPanel ? sizes.panel : 0;
  const open = (panelOpen === true || rxOpen) && panelWidth > 0;
  const roomForSections = layoutClass === 'desktop' || width >= READER_ASIDES.minWidthForSections;
  const cap = MAX_WIDTH.reader[layoutClass]!;
  // The web keeps its section list beside an open panel, unless Ask Rx would leave the column too narrow to read.
  const keepsList = layoutClass === 'desktop' ? !rxOpen || width - sizes.sections - panelWidth - gutter * 2 >= READER_ASIDES.rxMinColumn : !open;
  const sectionsWidth = roomForSections && keepsList ? sizes.sections : 0;
  // The rail only where it costs the column nothing: beside the open panel it must leave the full measure (1000–1041
  // wide it would not, and there is no gutter wide enough to hold it), so there the list waits for the panel to close.
  const railFits = width - READER_ASIDES.rail - (open ? panelWidth : 0) - gutter * 2 >= cap;
  const sectionsRail = roomForSections && sectionsWidth === 0 && railFits ? READER_ASIDES.rail : 0;
  const left = sectionsWidth + sectionsRail;
  const available = Math.max(0, width - left - (open ? panelWidth : 0) - gutter * 2);
  const contentWidth = Math.min(cap, available);
  const columnLeft = left + gutter + Math.max(0, (available - contentWidth) / 2);
  // A phone on its side (under 600 tall) keeps the phone's reader: no Contents drawer (ADR-0013 §2).
  const contentsDrawer = sectionsWidth === 0 && sectionsRail === 0 && !(!web && height > 0 && height < TABLET_MIN_SIDE);
  const wideWidth = Math.max(contentWidth, Math.min(READER_TABLE.maxWidth[layoutClass], available));
  return { layoutClass, gutter, markLane: 0, sectionsWidth, sectionsRail, sectionsFlyout: sectionsRail ? sizes.sections : 0, panelWidth, asideWidth: 0, contentWidth, columnLeft, wideWidth, contentsDrawer, ...readerBar(width, columnLeft, contentWidth, contentsDrawer), rx, rxWidth: 0 };
}

/**
 * The signed-in app's frame (boards "Today", TodayIsland*, *WebIsland*, ADR-0013): a tab bar under the screen on
 * phones; everywhere else, tablets in both orientations and the web from 600 wide, the floating island (a pill as wide
 * as its tabs, in its own strip below the page). One column, or two side by side only when the window is wider than
 * tall and there is room for both at a readable width.
 */
export type AppNav = 'bar' | 'island';

const APP_GUTTER: Record<LayoutClass, number> = { phone: 16, tablet: 40, desktop: 40 };
const APP_MAX_WIDTH = 1160;
/** The page's top padding under the safe area: a phone's, and a tablet's. */
const APP_TOP = { phone: 12, tablet: 40 } as const;
/**
 * The web's one shell from 1200 wide (boards *WebIsland*): every tab's page is at most `width` wide and centred, never
 * closer than `gutter` to the window's edge, with its head `top` from the top, so a title never moves between tabs.
 * Under `unpinBelow` tall (a short window, or one zoomed to 200%) the island's strip is not pinned: it ends the page
 * and scrolls with it, so the page keeps the window's height.
 */
export const APP_WEB_SHELL = { width: 1200, gutter: 48, top: 28, unpinBelow: 520 } as const;
/** A window held upright (taller than wide) is one column, at most this wide (boards TodayIslandPortrait, TodayIslandLarge). */
export const APP_UPRIGHT_WIDTH = 760;
/** A state card (offline, a failure, nothing here yet) is never wider than this, centred where there is more room (board "States"). */
export const STATE_PANEL_WIDTH = 560;
/** Below this main-column width the cards stack in one column. */
export const APP_TWO_COLUMNS_FROM = 720;

/**
 * The tab island's measures (board TodayIsland*), owned here: a tab's least width and height, the pill's padding and
 * the gap between tabs, and the strip's padding above the pill and above the safe area's bottom (`stripPad`; a browser
 * window has no safe area, so the web's strip has its own, `webStrip`: 82 tall with the pill, which is 61 with a tab's
 * glyph and label). In the apps the strip sits below the page, so nothing floating needs to clear it; on the web it is
 * held at the foot of the page's scroller, and `AppScreen` keeps what floats over the page above it.
 */
export const ISLAND = { tabMinWidth: 72, tabMinHeight: 44, tabPadX: 10, pillPad: 6, gap: 2, stripPad: 8, webStrip: { top: 8, bottom: 13 } } as const;

export interface AppLayout extends Layout {
  nav: AppNav;
  /** The page's top padding, under the safe area. */
  top: number;
  /** The navigation stays at the window's foot while the page scrolls. False: it ends the page (a short browser window). */
  navPinned: boolean;
  columns: 1 | 2;
}

/**
 * The app frame for a window `width` × `height` (0: as wide as tall). `web`: only a device can be a phone on its side,
 * so a browser window is judged by its width alone (a 1280 × 590 laptop window is a desktop); from 1200 wide it takes
 * the web's shell ({@link APP_WEB_SHELL}), and a short one lets its island scroll with the page.
 */
export function appLayoutFor(width: number, height = 0, web = true): AppLayout {
  const tall = height > 0 && !web ? height : TABLET_MIN_SIDE;
  const phoneShaped = width < TABLET_MIN_SIDE || tall < TABLET_MIN_SIDE;
  const layoutClass: LayoutClass = phoneShaped ? 'phone' : layoutClassFor(width);
  const nav: AppNav = phoneShaped ? 'bar' : 'island';
  const shell = web && layoutClass === 'desktop';
  const gutter = shell ? APP_WEB_SHELL.gutter : APP_GUTTER[layoutClass];
  const upright = !phoneShaped && height > width;
  const cap = upright ? APP_UPRIGHT_WIDTH : shell ? APP_WEB_SHELL.width : APP_MAX_WIDTH;
  const contentWidth = Math.min(cap, Math.max(0, width - gutter * 2));
  return {
    layoutClass,
    gutter,
    asideWidth: 0,
    contentWidth,
    nav,
    top: phoneShaped ? APP_TOP.phone : shell ? APP_WEB_SHELL.top : APP_TOP.tablet,
    navPinned: !(web && nav === 'island' && height > 0 && height < APP_WEB_SHELL.unpinBelow),
    columns: !phoneShaped && !upright && contentWidth >= APP_TWO_COLUMNS_FROM ? 2 : 1,
  };
}

/**
 * THE card over the screen (round 3, A3-02): every sheet (Me, the switch, the plans, the explanation) takes its frame
 * from here through the one `Sheet` primitive. On phones a bottom sheet the width of the window; on tablet (portrait
 * and landscape) and the web never edge to edge but a centred card at most {@link SHEET_MAX_WIDTH} wide (the reader's
 * column and a little), rounded on every corner, so its lines keep a readable measure.
 */
export const SHEET_MAX_WIDTH = 640;
/** The card's inner side padding: the phone gutter on phones, a roomier one on the centred card. */
const SHEET_GUTTER = { phone: 20, wide: 32 } as const;

export interface SheetLayout {
  layoutClass: LayoutClass;
  /** `sheet`: from the bottom edge, edge to edge (phones). `dialog`: a centred card (tablet and web). */
  kind: 'sheet' | 'dialog';
  width: number;
  /** False on phones: the sheet runs edge to edge. */
  centred: boolean;
  /** The card's inner side padding. */
  gutter: number;
}

export function sheetLayoutFor(width: number): SheetLayout {
  const layoutClass = layoutClassFor(width);
  if (layoutClass === 'phone') return { layoutClass, kind: 'sheet', width, centred: false, gutter: SHEET_GUTTER.phone };
  const w = Math.min(SHEET_MAX_WIDTH, Math.max(0, width - GUTTER[layoutClass] * 2));
  return { layoutClass, kind: 'dialog', width: w, centred: true, gutter: SHEET_GUTTER.wide };
}

/**
 * Daily recall's frame (boards "Recall" on phones, "Recall, tablet", "Recall, web"): one card at a time in the centred
 * `recall` column (the full width between gutters on phones, at most 680 on narrow tablets and the web). Phones pin the
 * rating buttons under the screen; wider windows put them under the card. A tablet with room for both puts the card's
 * column (at most {@link RECALL_SOURCE}.card) beside the block of the note the card came from ({@link RECALL_SOURCE}.width);
 * the web adds a quiet note beside the card ("Today's recall") when the window has room for it.
 */
export const RECALL_NOTE = { width: 300, gap: 32, minWidth: 180 } as const;
export const RECALL_SOURCE = { width: 420, gap: 24, card: 640, minCard: 440 } as const;
/**
 * Daily recall on the web (round 3, A3-11): one centred 1100 grid, the card (620) and the note's source block (440)
 * side by side, top-aligned, so the source reads at a full measure instead of a squeezed note in the margin.
 */
export const RECALL_WEB = { card: 620, source: 440, gap: 40, minCard: 520 } as const;
/** Recall's top bar: its height under the safe area and its side inset (the ⋯ sits that far from the window's edge). */
export const RECALL_BAR = { phone: { height: 48, inset: 8 }, wide: { height: 64, inset: 24 } } as const;
/** The card's ⋯ menu: this wide at most, opening just under the bar at the ⋯. */
export const RECALL_MENU = { width: 260, gap: 4 } as const;

export interface RecallLayout extends Layout {
  /** The note beside the card on the web (0: none), {@link RECALL_NOTE}.gap to the card's right. */
  noteWidth: number;
  /** The note's source block beside the card on a tablet or the web (0: none), `sourceGap` to the card's right. */
  sourceWidth: number;
  /** The gap between the card's column and the source block. */
  sourceGap: number;
  /** The kind the screen's column takes: the card alone, or the card with the source block beside it. */
  screenKind: 'recall' | 'recallSplit';
  /** Phones pin the rating buttons under the screen; wider windows put them right under the card. */
  pinnedActions: boolean;
  /** The top bar's height and side inset ({@link RECALL_BAR}). */
  bar: { height: number; inset: number };
  /** Where the card's ⋯ menu opens: from the top of the safe area, from the right edge, and its width. */
  menu: { top: number; right: number; width: number };
}

export function recallLayoutFor(width: number): RecallLayout {
  const l = layoutFor(width, 'recall');
  const pinnedActions = l.layoutClass === 'phone';
  const bar = l.layoutClass === 'phone' ? RECALL_BAR.phone : RECALL_BAR.wide;
  const frame = { bar, menu: { top: bar.height + RECALL_MENU.gap, right: bar.inset, width: Math.min(RECALL_MENU.width, Math.max(0, width - bar.inset * 2)) } };
  if (l.layoutClass !== 'phone') {
    const s = l.layoutClass === 'tablet' ? { card: RECALL_SOURCE.card, source: RECALL_SOURCE.width, gap: RECALL_SOURCE.gap, minCard: RECALL_SOURCE.minCard } : RECALL_WEB;
    const split = layoutFor(width, 'recallSplit');
    const card = split.contentWidth - s.gap - s.source;
    if (card >= s.minCard)
      return { ...split, ...frame, contentWidth: Math.min(s.card, card), noteWidth: 0, sourceWidth: s.source, sourceGap: s.gap, screenKind: 'recallSplit', pinnedActions };
  }
  const side = (width - l.gutter * 2 - l.contentWidth) / 2 - RECALL_NOTE.gap;
  const noteWidth = l.layoutClass === 'desktop' && side >= RECALL_NOTE.minWidth ? Math.min(RECALL_NOTE.width, Math.floor(side)) : 0;
  return { ...l, ...frame, noteWidth, sourceWidth: 0, sourceGap: 0, screenKind: 'recall', pinnedActions };
}

/**
 * Buttons side by side ("Show answer | Check answer", "Guessing | Sure"): below `stackBelow` wide a window stacks them,
 * each the full width, so no label wraps to two lines and no type is shrunk (round 3, A3-08).
 */
export const BUTTON_ROW = { stackBelow: 360, gap: 10 } as const;

export function buttonRowStacksAt(width: number): boolean {
  return width < BUTTON_ROW.stackBelow;
}

/**
 * Equal chips sharing one row (the four reminder times: "6:30 am", "1 pm", "9 pm", "Other…"): each needs room for its
 * longest label on one line at the label size ("6:30 am" is about 56 wide in Inter 600 at 15) plus its side padding (8
 * each side) and outline. So a phone's column holds one row of four from 360 wide; only a narrower phone (320) sits
 * them two by two. Type is never shrunk to fit and a label never ends in "…" (round 2 A30, round 3 design question).
 */
export const CHIP_ROW = { gap: 8, minChip: 74 } as const;

export function chipsPerRowFor(columnWidth: number, count: number): number {
  const each = (columnWidth - CHIP_ROW.gap * (count - 1)) / count;
  return each >= CHIP_ROW.minChip ? count : Math.min(count, 2);
}
