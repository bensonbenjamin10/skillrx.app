/**
 * Me's page (ADR-0042 point 6, the Open notes boards): a band of the opening's moving notes at the top, and one white
 * panel over it that holds everything else, in one column on a phone, two on a tablet and three on the web. The page
 * scrolls as one. Every measure comes from here.
 */
export interface MeLayout {
  columns: 1 | 2 | 3;
  /** The band's height, and how much of its foot the panel covers. */
  band: number;
  overlap: number;
  /** The brand over the band. */
  markTop: number;
  markLeft: number;
  /** The notes in the band: the middle of the page in front, its width, how far down it starts, and the sky's depth. */
  stage: { centre: number; page: number; top: number; sky: number };
  panel: { padX: number; padTop: number; /** The content's width inside the panel. */ width: number };
  /** Between the columns, and between the blocks of one. */
  gapX: number;
  gapY: number;
  /** How many parts of the book show before "See all". */
  parts: number;
}

const TWO_FROM = 700;
const THREE_FROM = 1100;
const SHORT = 560;
const CONTENT_MAX = 1240;

export function meLayoutFor(width: number, height: number): MeLayout {
  const columns = width >= THREE_FROM ? 3 : width >= TWO_FROM ? 2 : 1;
  // A phone on its side sees little at once: the band is only the mark's row.
  const short = height > 0 && height < SHORT;
  // A computer window or a tablet on its side: what she kept stands in the first view.
  const low = !short && columns === 3 && height > 0 && height < 880;
  const band = short ? 92 : columns === 1 ? 184 : columns === 2 ? 232 : low ? 156 : 208;
  const padX = columns === 1 ? 20 : columns === 2 ? 40 : 48;
  const room = Math.min(CONTENT_MAX, width - padX * 2);
  return {
    columns,
    band,
    overlap: 30,
    markTop: short ? 8 : columns === 1 ? 10 : low ? 14 : 22,
    markLeft: columns === 1 ? 16 : Math.max(padX, (width - room) / 2),
    stage: { centre: width / 2, page: columns === 1 ? Math.min(250, width * 0.6) : columns === 2 ? 280 : 340, top: short ? 72 : columns === 1 ? 60 : columns === 2 ? 84 : low ? 66 : 96, sky: band * 1.3 },
    panel: { padX, padTop: columns === 1 ? 20 : low ? 20 : 28, width: room },
    gapX: columns === 3 ? 44 : 36,
    gapY: columns === 1 ? 26 : low ? 20 : 30,
    parts: columns === 3 ? 6 : columns === 2 ? 5 : 3,
  };
}
