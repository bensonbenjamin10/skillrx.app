import type { Block, InkPoint, InkSide } from '@skillrx/contracts';
import type { InkLine } from '../engine';
import type { LassoWiring } from '../lasso/useLasso';
import type { InkOrigin, Registry } from '../registry';
import type { InkDevice } from './frame';
import type { MarginSeen } from './measure';
import type { PenLive } from './live';
import type { PenAct, PenMode } from './mode';
import type { PenStore, Signal } from './store';

/** The block a margin stroke is being written beside, and on which side. */
export interface MarginWriting {
  block: string;
  side: InkSide;
}

/**
 * What the pen's surface (`PenArea`, over the whole of the note's scroll content) and the note's ink (`InkProvider`) are
 * given by the reader (`useReaderPen`). The strokes and the eraser's sweep live in `store` and `hiding`, outside React
 * state, so a lift or an eraser hit redraws the ink and not the whole reader (review M2).
 */
export interface PenWiring {
  mode: PenMode;
  act: (a: PenAct) => void;
  /** The note's local changes: where part 3 saves from. */
  store: PenStore;
  live: PenLive;
  /** Strokes the eraser is passing over now: gone from the page before she lifts (empty: none). */
  hiding: Signal<ReadonlySet<string>>;
  /** Strokes the server will not show (refused for the note's limit, or that an Undo could not bring back, R1-168). */
  refused: Signal<ReadonlySet<string>>;
  /** An eraser sweep took `n` strokes away in change `id`: "3 strokes erased." with Undo. */
  erased: (n: number, id: string) => void;
  /** Change `id` was made outside the pen's strokes (a margin note's Delete, R1-177): `text` on the reader's line with Undo, while Undo would undo it. */
  undoable: (text: string, id: string) => void;
  topic: string;
  version: number;
  /** The blocks shown, in order. */
  blocks: readonly Block[];
  device: InkDevice;
  /** Each block's ink origin (R1-166): where the pen writes from. */
  origins: Registry<InkOrigin>;
  /** The lines over the words as the note's ink was last planned (`InkProvider` keeps it): what the eraser meets. */
  over: { current: ReadonlyMap<string, readonly InkLine[]> };
  /** "Show my ink" is off (R1-170): a touch-down on the note shows it again (`showInk.ts` `penDown`). */
  inkOff: boolean;
  showInk?: (on: boolean) => void;
  /** The lasso (R1-169): what a loop caught, its pill and its drawing. Absent: no lasso. */
  lasso?: LassoWiring;
  /**
   * Margin notes (R1-174): each block's row, the notes standing in place (what the eraser and the lasso meet), and the
   * block a margin stroke is being written beside now (its thin teal line, board rule 2). Absent: no margin writing.
   */
  margin?: MarginSeen & {
    writing: Signal<MarginWriting | null>;
    /** The note's scroll offset and its view's height (`useReaderPen`'s `scrolled`): the margins are ruled only round what is on screen (H1). */
    scroll: Signal<{ y: number; height: number }>;
    /** A pen tap at `at` (the surface's px) on a folded note's tab opens the note (`InkProvider`): true when it did (L2). */
    tabAt: { current: ((at: InkPoint, surface: unknown) => Promise<boolean>) | null };
  };
  /** The pen landed on the note (board PenTouch): on a tablet "Draw with a finger" turns off, and the device remembers a pen. */
  penUsed?: () => void;
}
