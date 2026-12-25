/**
 * The opening's frame (ADR-0042, the Open notes boards): a moving picture of notes behind one white panel. The panel
 * is a sheet from the foot of a phone, a card low on a tablet, and stands at the right of a wide or a short window.
 * Every measure the scene, the panel and what Rx says take comes from here.
 */
export type OpenMode = 'sheet' | 'card' | 'side';

export interface OpenLayout {
  /** A phone on its side: little is seen at once, so what is held in place is kept to the main action. */
  short: boolean;
  mode: OpenMode;
  /** Larger type and roomier panel: everywhere but the phone's sheet. */
  roomy: boolean;
  /** Under this from the safe area's top: the brand and what Rx says. */
  headTop: number;
  headLeft: number;
  /** What Rx says is at most this wide. */
  sayWidth: number;
  panel: { width: number; maxHeight: number; padX: number; padTop: number; padBottom: number; radius: number; /** Room between the panel and the window's edge (0: it touches the edge). */ inset: number; bottom: number; /** A full list's panel starts this far under the safe area. */ overTop: number };
  /** The scene: where its middle is, how wide the page in front is, and how far down it starts under the safe area. */
  stage: { centre: number; page: number; top: number; /** Down to here the sky's colours run. */ sky: number; /** What is pinned beside the page ends here. */ edge: number };
}

/** The panel stands beside the scene from this wide, or in a window this short that has the room (a phone on its side). */
const SIDE_FROM = 1200;
const SHORT = 560;
const SHORT_SIDE_FROM = 600;
const CARD_FROM = 600;
/** The note page as drawn: 300 by 408. */
export const NOTE_PAGE = { width: 300, height: 408 } as const;
const RATIO = NOTE_PAGE.height / NOTE_PAGE.width;

export function openLayoutFor(width: number, height: number): OpenLayout {
  const short = height < SHORT && width >= SHORT_SIDE_FROM;
  if (width >= SIDE_FROM || short) {
    const inset = short ? 12 : 24;
    const panel = Math.min(528, Math.round((width - inset * 2) * (short ? 0.56 : 0.42)));
    const room = width - panel - inset * 3;
    const top = short ? 72 : 150;
    return {
      mode: 'side', short, roomy: !short, headTop: short ? 12 : 34, headLeft: short ? 20 : 44, sayWidth: Math.min(400, room - 20),
      panel: { width: panel, maxHeight: height - inset * 2, padX: short ? 24 : 48, padTop: short ? 16 : 40, padBottom: short ? 16 : 32, radius: 26, inset, bottom: inset, overTop: 0 },
      stage: { centre: inset + room / 2, page: Math.max(120, Math.min(room * 0.46, 430, ((height - top) * 0.82) / RATIO)), top, sky: height * 0.82, edge: width - panel - inset * 2 + 4 },
    };
  }
  if (width >= CARD_FROM) {
    const top = 132;
    return {
      mode: 'card', short: false, roomy: true, headTop: 24, headLeft: 32, sayWidth: 380,
      panel: { width: Math.min(600, width - 48), maxHeight: Math.min(height - 170, Math.max(height * 0.68, 620)), padX: 32, padTop: 26, padBottom: 26, radius: 30, inset: 24, bottom: 48, overTop: 132 },
      stage: { centre: width / 2, page: Math.min(width * 0.46, 430, ((height - top) * 0.46) / RATIO), top, sky: height * 0.62, edge: width },
    };
  }
  return {
    mode: 'sheet', short: false, roomy: false, headTop: 12, headLeft: 16, sayWidth: Math.min(302, width - 84),
    panel: { width, maxHeight: Math.min(height - 140, Math.max(height * 0.73, 560)), padX: 20, padTop: 16, padBottom: 22, radius: 30, inset: 0, bottom: 0, overTop: 62 },
    stage: { centre: width / 2, page: Math.min(250, width * 0.6), top: 68, sky: height * 0.5, edge: width },
  };
}
