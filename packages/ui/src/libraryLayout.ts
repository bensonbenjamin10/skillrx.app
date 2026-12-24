import { APP_WEB_SHELL, appLayoutFor } from './layout';

/**
 * The Library's panes (ADR-0035 §1 and §2; boards Main, LibraryUpright, LibrarySide, LibraryUltraSide, LibraryWeb), for a
 * window `width` × `height`. They fill the window: no gutter outside them and no greatest width. One pane is the
 * phone's page; two are the parts and the notes; three add the open note.
 */
export interface LibraryLayout {
  panes: 1 | 2 | 3;
  /** The parts' pane; 0 on one pane. */
  partsWidth: number;
  /** The notes' pane; 0 where it takes what is left (one and two panes). */
  notesWidth: number;
  /** The gutter inside the parts' pane, the notes' pane and the open note's. */
  gutter: { parts: number; notes: number; page: number };
  /**
   * How the note to carry on with stands over two panes: whole, or as the one Resume bar where the window is short.
   * One pane folds it as the page scrolls; on three it is the open note itself.
   */
  lead: 'block' | 'bar' | 'none';
}

/** Narrower than this, the notes have no room beside the parts. */
const TWO_FROM = 744;
/** From here a window wider than tall holds the open note too, on a line of at least 40 characters. */
const THREE_FROM = 1024;
/** Shorter than this, the whole block would leave the notes less than half of the window. */
const BLOCK_FROM = 800;

export function libraryLayoutFor(width: number, height: number, web: boolean): LibraryLayout {
  const app = appLayoutFor(width, height, web);
  // A phone on either side, and a browser window too short to hold the island: one page that scrolls whole.
  if (app.nav === 'bar' || width < TWO_FROM || (web && height > 0 && height < APP_WEB_SHELL.unpinBelow)) return { panes: 1, partsWidth: 0, notesWidth: 0, gutter: { parts: 20, notes: 20, page: 20 }, lead: 'none' };
  if (width < THREE_FROM || height > width) return { panes: 2, partsWidth: width < 820 ? 264 : 288, notesWidth: 0, gutter: { parts: 20, notes: 24, page: 24 }, lead: height === 0 || height >= BLOCK_FROM ? 'block' : 'bar' };
  const [partsWidth, notesWidth, page] = width < 1100 ? [240, 380, 28] : width < 1280 ? [264, 400, 40] : width < 1600 ? [320, 460, 56] : [340, 540, 69];
  return { panes: 3, partsWidth, notesWidth, gutter: { parts: width < 1280 ? 18 : 24, notes: 20, page }, lead: 'none' };
}
