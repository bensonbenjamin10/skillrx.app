import { useCallback, useState } from 'react';
import { useSession } from '../../../../session/context';
import { isNetworkError } from '../../../../states/failure';

/** Transcripts read this session, so one opened once still opens offline (board "Reader with media offline"). */
const kept = new Map<string, string>();

export type TranscriptState = { status: 'closed' } | { status: 'loading' } | { status: 'open'; text: string } | { status: 'failed'; offline: boolean };

/**
 * What a tap on the transcript button does: an open (or opening) transcript closes; a closed or failed one opens, from
 * the copy kept this session or by asking (`fetch`). A failed one is asked again, so the button is its Try again.
 */
export function transcriptTap(state: TranscriptState, keptText: string | undefined): { next: TranscriptState; fetch: boolean } {
  if (state.status === 'open' || state.status === 'loading') return { next: { status: 'closed' }, fetch: false };
  if (keptText !== undefined) return { next: { status: 'open', text: keptText }, fetch: false };
  return { next: { status: 'loading' }, fetch: true };
}

/** A video's transcript (R1-30, our text, never the host's): fetched when the doctor opens it, then kept. */
export function useTranscript(topic: string, id: string): { state: TranscriptState; toggle: () => void } {
  const { client } = useSession();
  const key = `${topic}/${id}`;
  const [state, setState] = useState<TranscriptState>({ status: 'closed' });
  const toggle = useCallback(() => {
    const { next, fetch } = transcriptTap(state, kept.get(key));
    setState(next);
    if (!fetch) return;
    client.media.transcript({ topic, id }).then(
      (r) => {
        kept.set(key, r.text);
        setState((s) => (s.status === 'loading' ? { status: 'open', text: r.text } : s));
      },
      (e: unknown) => setState((s) => (s.status === 'loading' ? { status: 'failed', offline: isNetworkError(e) } : s)),
    );
  }, [client, key, state, topic, id]);
  return { state, toggle };
}
