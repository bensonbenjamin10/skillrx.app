import type { AppLayout } from './layout';

/**
 * Today's open page (ADR-0045): the day's note lying open on warm paper, with the week's others behind it. In one column
 * the ink card overlaps the page's foot; in two it stands beside the pages. Every measure comes from here.
 */
export interface TodayLayout {
  /** The page in front. */
  page: { width: number; height: number; padX: number; padY: number };
  /** The room the pages take in the column: less than the page is tall in one column, where the ink card covers its foot. */
  room: number;
  /** How far the ink card stands over that room (one column). */
  overlap: number;
  /** How far the paper runs under the row (two columns). */
  under: number;
  large: boolean;
}

/** A phone too short to show the page, the ink card and its button at once. */
const SHORT = 740;

export function todayLayoutFor(l: Pick<AppLayout, 'layoutClass' | 'contentWidth'>, two: boolean, height = 0): TodayLayout {
  if (two) {
    const beside = l.contentWidth * TODAY_SPLIT.pages;
    const width = Math.round(Math.min(500, beside * 0.74));
    return { page: { width, height: 376, padX: 34, padY: 28 }, room: 376, overlap: 0, under: 28, large: true };
  }
  if (l.layoutClass === 'phone') {
    const short = height > 0 && height < SHORT;
    const width = Math.round(Math.min(340, l.contentWidth - 60));
    return { page: { width, height: short ? 220 : 274, padX: 20, padY: 18 }, room: short ? 168 : 238, overlap: short ? 40 : 46, under: 0, large: false };
  }
  const width = Math.round(Math.min(534, l.contentWidth * 0.7));
  return { page: { width, height: 400, padX: 34, padY: 28 }, room: 404, overlap: 74, under: 0, large: true };
}

/** How the row shares its width between the ink card and the pages (two columns). */
export const TODAY_SPLIT = { ink: 0.43, pages: 0.57 } as const;
