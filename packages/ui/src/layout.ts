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

/** The gutters of a screen's column; for the seam's own files (the reader's frame is in `readerLayout.ts`). */
export const GUTTER: Record<LayoutClass, number> = { phone: 20, tablet: 32, desktop: 40 };

/** Max content width. `null` = the full width between gutters. The reader keeps a comfortable measure. */
export const MAX_WIDTH: Record<ContentKind, Record<LayoutClass, number | null>> = {
  feed: { phone: null, tablet: 760, desktop: 1160 },
  /** Every pre-Today step (welcome, sign-in, setup, first win) shares one column width per class (round 3, A3-05). */
  form: { phone: null, tablet: 520, desktop: 560 },
  /** Onboarding's setup steps: the same column as sign-in, so nothing jumps between steps. */
  chat: { phone: null, tablet: 520, desktop: 560 },
  reader: { phone: null, tablet: 672, desktop: 672 },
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
 * glyph and label; `divider` sets Search, the island's door, apart from the tabs: ADR-0032). In the apps the strip sits below the page, so nothing floating needs to clear it; on the web it is
 * held at the foot of the page's scroller, and `AppScreen` keeps what floats over the page above it.
 */
export const ISLAND = { tabMinWidth: 72, tabMinHeight: 44, tabPadX: 10, pillPad: 6, gap: 2, stripPad: 8, webStrip: { top: 8, bottom: 13 }, divider: { width: 1, height: 28, marginX: 6 } } as const;

/** Today's week and path side by side on an upright tablet (ADR-0033): each card at least this wide, with the cards' gap between. */
export const TODAY_PAIR_CARD_MIN = 310;
/** The gap between Today's cards (`space.xxl`). */
export const TODAY_CARD_GAP = 24;

export interface AppLayout extends Layout {
  nav: AppNav;
  /** The page's top padding, under the safe area. */
  top: number;
  /** The navigation stays at the window's foot while the page scrolls. False: it ends the page (a short browser window). */
  navPinned: boolean;
  columns: 1 | 2;
  /** Today alone: its week and path side by side in a one-column upright window (ADR-0033). */
  todayPair: boolean;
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
    todayPair: upright && contentWidth >= TODAY_PAIR_CARD_MIN * 2 + TODAY_CARD_GAP,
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
