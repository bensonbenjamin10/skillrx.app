/**
 * A note finished a moment ago, on its way from the reader to Today: its page shrinks into today's place in the week
 * (ADR-0045). Kept in memory only, and stale after {@link LANDS_WITHIN_MS}: Today met later has nothing to show.
 */
export const LANDS_WITHIN_MS = 4000;

let kept: { slug: string; at: number } | null = null;

export function finishedNote(slug: string, now = Date.now()): void {
  kept = { slug, at: now };
}
/** The note about to land, left where it is: two Todays may ask as one takes the other's place. */
export const landingNote = (now = Date.now()): string | null => (kept && now - kept.at <= LANDS_WITHIN_MS ? kept.slug : null);
/** It is landing, or never will. */
export const landed = (): void => {
  kept = null;
};
