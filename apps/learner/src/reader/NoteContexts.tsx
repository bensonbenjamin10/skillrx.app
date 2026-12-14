import type { ReactNode } from 'react';
import { ConceptLinksContext, type ConceptLinks } from './concepts/ConceptLinks';
import { MarksDoorContext, type MarksDoor } from './marks/MarksDoor';
import { RxSelectContext, type RxSelect } from './rx/select';

/** What the note's blocks read from the reader around them: the way to My marks, Rx's marks and selection, concept links. */
export function NoteContexts({ door, select, links, children }: { door: MarksDoor | null; select: RxSelect | null; links: ConceptLinks | null; children: ReactNode }) {
  return (
    <MarksDoorContext.Provider value={door}>
      <RxSelectContext.Provider value={select}>
        <ConceptLinksContext.Provider value={links}>{children}</ConceptLinksContext.Provider>
      </RxSelectContext.Provider>
    </MarksDoorContext.Provider>
  );
}
