import type { Signal } from '../pen/store';
import type { LassoShown } from './useLasso';

/** The web writes nothing (server v2.1): there is no lasso, and no loop to draw (`LassoLoop.native.tsx` in the apps). */
export function LassoLoop(_: { shown: Signal<LassoShown | null> }) {
  return null;
}
