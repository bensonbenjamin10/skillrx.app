import type { ReactNode } from 'react';
import type { Track } from './track';

/** What `Mover` is given on every platform. */
export interface MoverProps {
  track: Track;
  /** Seconds the whole track takes. */
  secs: number;
  /** Screen points to one unit of the drawing. */
  scale: number;
  /** What it turns and grows about, in screen points from its top left. */
  pivot: { x: number; y: number };
  playing: boolean;
  width: number;
  height: number;
  children: ReactNode;
}
