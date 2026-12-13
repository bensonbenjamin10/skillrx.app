import type { PartAnchor } from './anchor';

/**
 * "Ask again on the new note": the note is loaded again, which starts the reader afresh, so the question and the part
 * it was about wait here for the reader that opens next on the same note. Taken once.
 */
export interface Carried {
  slug: string;
  anchor: PartAnchor;
  question: string;
}

let waiting: Carried | null = null;

export const carry = {
  put(c: Carried): void {
    waiting = c;
  },
  take(slug: string): Carried | null {
    const c = waiting?.slug === slug ? waiting : null;
    if (c) waiting = null;
    return c;
  },
};
