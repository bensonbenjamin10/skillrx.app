import type { ReactNode } from 'react';

/** The web has no pen input (no writer in contract v2.1): no Gesture Handler. The apps use `GestureRoot.native.tsx`. */
export function GestureRoot({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
