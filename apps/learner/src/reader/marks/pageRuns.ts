import type { Span } from '@skillrx/contracts';
import { MISSED_DOT, pageRefText, playChipText } from '../blocks/runText';
import { linkPieces } from '../concepts/linkPieces';

/** How a run of the page is drawn: the note face (bold or not), a play link's chip, a missed concept's dot, the page ref. */
export type RunFace = 'note' | 'bold' | 'chip' | 'dot' | 'ref';

export interface PageRun {
  text: string;
  face: RunFace;
  italic: boolean;
}

/**
 * The runs of a paragraph as the reader draws them (R1-178 review M2; `Prose` → `Rich`, `PlayLinkSpan`,
 * `ConceptLinkSpan`, `PageRef`), so My marks' crop breaks its lines where the page did: a play link is its chip's
 * characters in the UI face, one unbroken run; a concept missed in two questions or more has its dot after its last
 * piece (as the reader draws it now: whether it was missed when she wrote is not kept, and the reader's own ink over
 * the words follows today's dot too); the page ref ends the last line. Marks, kept words and the reading line only
 * colour runs, so they are left out. Pure.
 */
export function pageRuns(spans: readonly Span[], how: { web: boolean; missed: (slug: string) => boolean; pageRef: string | null }): PageRun[] {
  const links = linkPieces(spans);
  const out: PageRun[] = [];
  for (const s of spans) {
    const piece = links.next(s.text);
    if (s.play) {
      out.push({ text: playChipText(s.text, how.web), face: 'chip', italic: false });
      continue;
    }
    out.push({ text: s.text, face: s.bold ? 'bold' : 'note', italic: !!s.italic });
    if (s.concept && (piece?.last ?? true) && how.missed(s.concept)) out.push({ text: MISSED_DOT, face: 'dot', italic: false });
  }
  if (how.pageRef) out.push({ text: pageRefText(how.pageRef), face: 'ref', italic: false });
  return out;
}

/** The runs' characters, for a guess at the line count before they are laid out. */
export const runsLength = (runs: readonly PageRun[]): number => runs.reduce((n, r) => n + r.text.length, 0);
