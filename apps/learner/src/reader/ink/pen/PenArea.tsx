import type { ReactNode } from 'react';
import type { PenWiring } from './wiring';

/**
 * The web writes nothing (contract v2.1 has no web writer): no surface, no Gesture Handler. The apps use
 * `PenArea.native.tsx`. The reader never gives the web a pen, so this is only the bundler's other half.
 */
export function PenArea({ children }: { pen: PenWiring; children: ReactNode }) {
  return <>{children}</>;
}
