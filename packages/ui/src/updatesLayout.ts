import { layoutClassFor, type LayoutClass } from './layout';

/**
 * Daily updates' measures (ADR-0038; boards FeedPhone, FeedUpright, UpdatesWeb, ArticlePhone, Approve), for a window
 * `width` wide. From `SPLIT_FROM` the list stands beside the open update; under it each is its own page with a bar.
 */
export interface UpdatesLayout {
  layoutClass: LayoutClass;
  /** The list and the open update side by side. */
  split: boolean;
  /** The list's pane; 0 where there is one page. */
  listWidth: number;
  /** How far the bookmark stands from the window's edge beside the list: clear of the words at every width. */
  saveRight: number;
  /** See all's column and the room each side of it. */
  feed: { width: number; gutter: number };
  /** The open update's column: its measure, the room above and under it, and the height of its picture and film. */
  article: { width: number; top: number; foot: number; hero: number; film: number; /** The width of the upright film it opens with, beside words on tablet and web. */ upright: number; wide: boolean };
  /** The admin's check: the update beside its claims, and the claims' width. */
  check: { split: boolean; side: number; article: UpdatesLayout['article'] };
}

/** The list's pane and an update at its measure fit side by side from here. */
export const SPLIT_FROM = 1120;
const LIST_WIDTH = 420;
const MEASURE = 680;
const CHECK_MEASURE = 640;
/** The least room each side of an update that has a pane beside it. */
const PANE_GUTTER = 44;

const article = (room: number, layoutClass: LayoutClass, measure: number, gutter: number, split: boolean): UpdatesLayout['article'] => {
  const wide = layoutClass !== 'phone';
  const width = Math.min(measure, Math.max(0, room - gutter * 2));
  return { width, upright: wide ? Math.min(340, Math.round(width * 0.52)) : width, top: wide ? (split ? 44 : 28) : 20, foot: wide ? 60 : 32, hero: wide ? 260 : 184, film: wide ? 300 : 196, wide };
};

export function updatesLayoutFor(width: number): UpdatesLayout {
  const layoutClass = layoutClassFor(width);
  const phone = layoutClass === 'phone';
  const split = width >= SPLIT_FROM;
  const listWidth = split ? LIST_WIDTH : 0;
  const gutter = phone ? 14 : 40;
  const page = phone ? 18 : split ? PANE_GUTTER : 40;
  const side = split ? Math.min(580, Math.round(width * 0.4)) : 0;
  const open = article(width - listWidth, layoutClass, MEASURE, page, split);
  return {
    layoutClass,
    split,
    listWidth,
    feed: { width: Math.min(840, Math.max(0, width - gutter * 2)), gutter },
    article: open,
    saveRight: Math.max(0, Math.min(16, Math.floor((width - listWidth - open.width) / 2) - 44)),
    check: { split, side, article: article(width - side, layoutClass, CHECK_MEASURE, page, split) },
  };
}

/** A card on Today's row: on a phone, then on tablet and web. */
export const updateTileWidth = (layoutClass: LayoutClass): number => (layoutClass === 'phone' ? 248 : 238);
