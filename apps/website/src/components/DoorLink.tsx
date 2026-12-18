'use client';

import type { ReactNode } from 'react';
import { STAGE_EVENT } from '../data/doors';

/**
 * A "Where you stand" door's link. Without script it is an address (`/?stage=pg#plan-card`) the server opens on that stage;
 * with script it changes the plan card in place and scrolls to it, so the page never reloads between the two.
 */
export function DoorLink({ stage, className, children }: { stage: string; className?: string; children: ReactNode }) {
  const href = `/?stage=${encodeURIComponent(stage)}#plan-card`;
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const card = document.querySelector<HTMLElement>('#plan-card[data-plan-ready]');
        if (!card) return;
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(STAGE_EVENT, { detail: stage }));
        // The address keeps every other parameter (utm, gclid) and names the stage, so a reload opens the same plan.
        const url = new URL(window.location.href);
        url.searchParams.set('stage', stage);
        url.hash = 'plan-card';
        window.history.replaceState(window.history.state, '', url);
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
        // Focus follows to the card's title, so a keyboard or screen-reader visitor lands where the plan changed.
        document.getElementById('plan-card-title')?.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}
