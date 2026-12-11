import { OFFLINE_TITLE } from '../states/copy';
import { errorBody, type LoadFailure } from '../states/failure';

/** The words for a note that did not open (board "States"). */
export function readerFailureCopy(f: LoadFailure): { title: string; body: string; retry: boolean } {
  if (f.kind === 'offline') return { title: OFFLINE_TITLE, body: 'This topic needs a connection to open. Your place and answers are kept.', retry: true };
  if (f.kind === 'notFound') return { title: "This topic isn't available.", body: 'It may be under review. Your place and answers are kept for when it is back.', retry: false };
  return { title: "Couldn't open this topic.", body: errorBody(f), retry: true };
}
