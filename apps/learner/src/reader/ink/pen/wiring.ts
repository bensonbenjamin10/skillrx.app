import type { Block } from '@skillrx/contracts';
import type { InkDevice } from './frame';
import type { PenLive } from './live';
import type { PenAct, PenMode } from './mode';
import type { PenStore } from './store';

/** What the pen's surface over the note (`PenArea`) is given by the reader (`useReaderPen`). */
export interface PenWiring {
  mode: PenMode;
  act: (a: PenAct) => void;
  /** The note's local changes: where part 3 saves from. */
  store: PenStore;
  live: PenLive;
  /** Strokes the eraser is passing over now: gone from the page before she lifts (empty: none). */
  hide: (ids: ReadonlySet<string>) => void;
  /** An eraser sweep took `n` strokes away in change `id`: "3 strokes erased." with Undo. */
  erased: (n: number, id: string) => void;
  topic: string;
  version: number;
  /** The blocks shown, in order. */
  blocks: readonly Block[];
  device: InkDevice;
}
