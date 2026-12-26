import type { PublicNotes } from '@skillrx/contracts';
import { appLinks, type SiteConfig } from '../../config';
import { Closing } from '../home/Closing';
import { PageHead } from '../PageHead';
import { SiteShell } from '../SiteShell';
import { NotesFinder } from './NotesFinder';

const HEAD = { title: 'Find your next note', sub: 'Search by the name you use. Short names like PPH, MgSO4 or Bilsky work too. Read them free once you sign in.' };

/** Every live note by name. `notes` null: the list could not be read now. */
export function NotesPage({ config, notes, now, signedIn = false }: { config: SiteConfig; notes: PublicNotes | null; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="notes" freeMinutes={null} year={now.getFullYear()}>
      {notes?.subjects.length ? <NotesFinder all={notes} {...HEAD} /> : <PageHead title={HEAD.title} sub="The list isn’t loading right now. Reload the page in a minute." />}
      <Closing start={links.start} />
    </SiteShell>
  );
}
