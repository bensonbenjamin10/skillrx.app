import { OFFLINE_COPY } from '../states/copy';
import { errorBody, readsOffline, type LoadFailure } from '../states/failure';

/** The words for a note that did not open (board "States"). */
export function readerFailureCopy(f: LoadFailure): { title: string; body: string; retry: boolean } {
  if (readsOffline(f)) return { title: OFFLINE_COPY.title, body: OFFLINE_COPY.body, retry: true };
  if (f.kind === 'notFound') return { title: "This topic isn't available.", body: 'It may be under review. Your place and answers are kept for when it is back.', retry: false };
  return { title: "Couldn't open this topic.", body: errorBody(f.kind === 'other' ? f : { cause: 'server', ref: null }), retry: true };
}
