import type { ReactNode } from 'react';
import type { PenWiring } from './wiring';

type Surface = typeof import('./PenSurface.native').PenSurface;

/**
 * The pen's surface in the apps (R1-167). Gesture Handler is loaded here only with the pen on (review M7): the flag is
 * read in this file, as the build inlines it, so with it off the bundler drops the `require` and no Gesture Handler code
 * is bundled or run at start. The surface itself is `PenSurface.native.tsx`.
 */
const PenSurface: Surface | null = process.env.EXPO_PUBLIC_PEN === '1' ? (require('./PenSurface.native') as { PenSurface: Surface }).PenSurface : null;

export function PenArea({ pen, children }: { pen: PenWiring; children: ReactNode }) {
  return PenSurface ? <PenSurface pen={pen}>{children}</PenSurface> : <>{children}</>;
}
