import { createContext, useContext } from 'react';
import type { LinkLook } from './peek';
import type { TermRect } from './termRect';

/**
 * What the note's text needs to draw its concept links (R1-20): how a concept's link looks (null: not a link here, its
 * home is not live, so the words read as plain text), opening its peek from the term, and which one is open (its term
 * stays tinted). `lit`: the block a link opened this note at, tinted for a moment. Null outside a note: recall cards,
 * the definition inside a peek and Ask Rx's quotes draw plain text.
 */
export interface ConceptLinks {
  look: (slug: string) => LinkLook | null;
  open: (slug: string, at: TermRect | null) => void;
  openSlug: string | null;
  lit: string | null;
}

export const ConceptLinksContext = createContext<ConceptLinks | null>(null);
export const useConceptLinks = (): ConceptLinks | null => useContext(ConceptLinksContext);
