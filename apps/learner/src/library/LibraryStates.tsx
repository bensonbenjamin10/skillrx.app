import { type LoadFailure, noAnswerCopy } from '../states/failure';
import { LibraryMessage } from './LibraryMessage';
import type { HomePage } from './useHomePage';
import { comingCopy } from './view';

/** What a load that failed says (board StateLibraryError), with the server's reference when it sent one (worth quoting to support). */
export function failureWords(failure: LoadFailure, what: string): { title: string; body: string; action: string; quiet: boolean } {
  const none = noAnswerCopy(failure);
  if (none) return { title: none.title, body: none.body, action: none.action, quiet: true };
  const ref = failure.kind === 'other' && failure.ref ? ` (Ref ${failure.ref})` : '';
  return { title: `Couldn’t load ${what}`, body: `Something went wrong, on our side or with the connection. Your place in each note is safe.${ref}`, action: 'Try again', quiet: false };
}

/**
 * The Library with no list: a failure with Try again (her place in each note is on the server, and the words say it is
 * safe; with several books, it names the one that did not load), or a subject whose notes are still being written, with the subject that has some to open meanwhile.
 */
export function LibraryStates({ page, gutter }: { gutter?: number; page: Pick<HomePage, 'load' | 'coming' | 'retry' | 'setSubject' | 'name'> }) {
  const { load, coming } = page;
  if (coming) {
    const c = comingCopy(coming);
    const to = coming.elsewhere;
    return <LibraryMessage announce="status" level={2} gutter={gutter} title={c.title} body={c.body} action={c.action && to ? { label: c.action, onPress: () => page.setSubject({ id: to.id, name: to.name }) } : undefined} />;
  }
  if (load.state !== 'failed') return null;
  const w = failureWords(load.failure, page.name ?? 'the Library');
  return <LibraryMessage announce={w.quiet ? 'status' : 'alert'} level={2} gutter={gutter} title={w.title} body={w.body} action={{ label: w.action, onPress: page.retry }} />;
}
