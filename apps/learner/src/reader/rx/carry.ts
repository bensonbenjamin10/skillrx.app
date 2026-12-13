import type { PartAnchor } from './anchor';

/**
 * "Ask again on the new note": the note is loaded again, which starts the reader afresh, so the question and the part
 * it was about wait here for the reader that opens next on the same note. Taken once, and only for a short while: a
 * reload that failed, or a doctor who went elsewhere, must not find Ask Rx opening by itself later. Dropped at sign-out.
 */
export interface Carried {
  slug: string;
  anchor: PartAnchor;
  question: string;
}

/** A reload takes a second or two; past this the doctor has moved on. */
export const CARRY_MS = 30_000;

let waiting: (Carried & { at: number }) | null = null;

export const carry = {
  put(c: Carried, now = Date.now()): void {
    waiting = { ...c, at: now };
  },
  take(slug: string, now = Date.now()): Carried | null {
    const c = waiting;
    if (!c || c.slug !== slug) return null;
    waiting = null;
    return now - c.at <= CARRY_MS ? c : null;
  },
  drop(): void {
    waiting = null;
  },
};
