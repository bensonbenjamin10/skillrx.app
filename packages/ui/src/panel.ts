import { appLayoutFor, ISLAND, TABLET_MIN_SIDE } from './layout';

/** A panel beside an app page (Plan with Rx beside Today, boards PlanTablet and PlanWeb): its width. */
export const APP_PANEL_WIDTH = 440;
/** The narrowest the page keeps beside a panel; narrower, the panel's work opens as a screen of its own. */
const PAGE_MIN_BESIDE = 680;

/** Whether a panel fits beside the page: a landscape tablet or a wide browser window, never a phone or an upright tablet. */
export function panelFitsFor(width: number, height: number, web: boolean): boolean {
  return width - APP_PANEL_WIDTH >= PAGE_MIN_BESIDE && (web || height >= TABLET_MIN_SIDE);
}

/** Where a panel's work opens: beside the page, in a sheet over it (an upright tablet, a narrow browser), or as its own screen. */
export type PanelPlace = 'panel' | 'sheet' | 'screen';

/**
 * Where a panel's work opens in a window `width` × `height` (boards PlanTablet, PlanWeb, PlanPortrait): beside the page
 * where the panel fits ({@link panelFitsFor}); otherwise over the page in the one `Sheet` on anything the app frame
 * does not draw as a phone; on a phone, upright or on its side, as a screen of its own.
 */
export function panelPlaceFor(width: number, height: number, web: boolean): PanelPlace {
  if (panelFitsFor(width, height, web)) return 'panel';
  return appLayoutFor(width, height, web).layoutClass === 'phone' ? 'screen' : 'sheet';
}

/** The island's width: its three tabs and Search at their least, and the divider between (ADR-0032, ADR-0036). */
const ISLAND_WIDTH = 4 * ISLAND.tabMinWidth + 4 * ISLAND.gap + ISLAND.divider.width + 2 * ISLAND.divider.marginX + 2 * ISLAND.pillPad;
/** The page's right edge keeps this far from the panel; the island clears it by at least `ISLAND_CLEAR`. */
const PAGE_TO_PANEL = 40;
const ISLAND_CLEAR = 16;

/** Where the web page stands beside a panel (board PlanWebIsland). */
export interface BesidePanel {
  /** The page column's left edge: where it is with the panel closed. */
  left: number;
  /** Its width: to `PAGE_TO_PANEL` short of the panel. */
  width: number;
  /** How far right of the room's centre the island sits: at the window's centre while it clears the panel, else 0. */
  islandShift: number;
  /** The page's top padding with the panel closed, kept when it opens so the page does not move down. */
  top: number;
}

/**
 * The web page beside a panel: header and cards in one column that keeps its left edge where it is with the panel
 * closed and ends 40 short of the panel, at the same top; the island stays at the window's centre while it clears the panel by 16 or
 * more, otherwise it centres in the room left of the panel. `closed`: the page's frame with no panel.
 */
export function besidePanelFor(width: number, closed: { contentWidth: number; top: number }): BesidePanel {
  const left = Math.max(0, (width - closed.contentWidth) / 2);
  const room = width - APP_PANEL_WIDTH;
  const shift = (width - room) / 2;
  const clears = width / 2 + ISLAND_WIDTH / 2 + ISLAND_CLEAR <= room;
  return { left, width: Math.max(0, room - PAGE_TO_PANEL - left), islandShift: clears ? shift : 0, top: closed.top };
}
