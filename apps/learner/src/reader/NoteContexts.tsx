import type { ReactNode } from 'react';
import { ConceptLinksContext, type ConceptLinks } from './concepts/ConceptLinks';
import { InkContext, type NoteInk } from './ink/useNoteInk';
import { MarksDoorContext, type MarksDoor } from './marks/MarksDoor';
import { MediaDoneContext, type MediaDone } from './marks/MediaDone';
import type { NotePlaces } from './notes/noteRows';
import { NotePlacesContext } from './notes/NotePlaces';
import { RxSelectContext, type RxSelect } from './rx/select';

/** What the note's blocks read from the reader around them: the way to My marks, Rx's marks and selection, concept links, her typed notes, her ink, and where a video or lesson played to its end is told. */
export function NoteContexts({ door, select, links, notes, done, ink = null, children }: { door: MarksDoor | null; select: RxSelect | null; links: ConceptLinks | null; notes: NotePlaces | null; done: MediaDone | null; ink?: NoteInk | null; children: ReactNode }) {
  return (
    <MarksDoorContext.Provider value={door}>
      <RxSelectContext.Provider value={select}>
        <ConceptLinksContext.Provider value={links}>
          <NotePlacesContext.Provider value={notes}>
            <MediaDoneContext.Provider value={done}>
              <InkContext.Provider value={ink}>{children}</InkContext.Provider>
            </MediaDoneContext.Provider>
          </NotePlacesContext.Provider>
        </ConceptLinksContext.Provider>
      </RxSelectContext.Provider>
    </MarksDoorContext.Provider>
  );
}
