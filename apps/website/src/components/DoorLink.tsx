'use client';

import type { ReactNode } from 'react';
import { STAGE_EVENT } from '../data/doors';

/**
 * A "Where you stand" door's link. Without script it is an address (`/?stage=pg#plan`) the server opens on that stage;
 * with script it changes the plan card in place and scrolls to it, so the page never reloads between the two.
 */
export function DoorLink({ stage, className, children }: { stage: string; className?: string; children: ReactNode }) {
  const href = `/?stage=${encodeURIComponent(stage)}#plan`;
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const card = document.getElementById('plan');
        if (!card) return;
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(STAGE_EVENT, { detail: stage }));
        window.history.replaceState(window.history.state, '', href);
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      }}
    >
      {children}
    </a>
  );
}
