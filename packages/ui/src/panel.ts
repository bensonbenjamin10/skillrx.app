import { TABLET_MIN_SIDE } from './layout';

/** A panel beside an app page (Plan with Rx beside the Path, boards PlanTablet and PlanWeb): its width. */
export const APP_PANEL_WIDTH = 440;
/** The narrowest the page keeps beside a panel; narrower, the panel's work opens as a screen of its own. */
const PAGE_MIN_BESIDE = 680;

/** Whether a panel fits beside the page: a landscape tablet or a wide browser window, never a phone or an upright tablet. */
export function panelFitsFor(width: number, height: number, web: boolean): boolean {
  return width - APP_PANEL_WIDTH >= PAGE_MIN_BESIDE && (web || height >= TABLET_MIN_SIDE);
}
