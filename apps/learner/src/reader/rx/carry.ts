import type { PartAnchor, Picked } from './anchor';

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

/**
 * "Reload" on "Not saved. This note was updated." (rule 22 of the pill's Save and Highlight spec): the words the
 * doctor highlighted wait here the same way, and are saved on the new note if it still has them.
 */
export interface CarriedMark {
  slug: string;
  picked: Picked;
}

/** A reload takes a second or two; past this the doctor has moved on. */
export const CARRY_MS = 30_000;

let waiting: (Carried & { at: number }) | null = null;
let marking: (CarriedMark & { at: number }) | null = null;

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
  putMark(c: CarriedMark, now = Date.now()): void {
    marking = { ...c, at: now };
  },
  takeMark(slug: string, now = Date.now()): CarriedMark | null {
    const c = marking;
    if (!c || c.slug !== slug) return null;
    marking = null;
    return now - c.at <= CARRY_MS ? c : null;
  },
  drop(): void {
    waiting = null;
    marking = null;
  },
};
