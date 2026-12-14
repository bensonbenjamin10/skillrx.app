import { createContext, useContext } from 'react';
import type { LinkLook } from './peek';
import type { TermRect } from './termRect';

/**
 * What the note's text needs to draw its concept links (R1-20): how a concept's link looks (null: not a link here, its
 * home is not live or not in her book, D-77, so the words read as plain text), opening its peek from the term, and which one is open (its term
 * stays tinted). `lit`: the block a link opened this note at, tinted for a moment. Null outside a note: recall cards,
 * the definition inside a peek and Ask Rx's quotes draw plain text.
 */
export interface ConceptLinks {
  look: (slug: string) => LinkLook | null;
  /**
   * `key`: this link's own place (the same concept can be linked in two sections); `el`: the term, for the keys' way back
   * (web); `block`: the note's block the term is in, so "Also in this note" leaves out the section she is reading.
   */
  open: (slug: string, at: TermRect | null, key: string, el?: unknown, block?: string | null) => void;
  /** The link whose peek is up: only it is tinted. */
  openKey: string | null;
  lit: string | null;
}

export const ConceptLinksContext = createContext<ConceptLinks | null>(null);
export const useConceptLinks = (): ConceptLinks | null => useContext(ConceptLinksContext);
/** The note's block a run of text is drawn in (`LitBlock` gives it): a link says where it was opened from. */
export const TermBlockContext = createContext<string | null>(null);
