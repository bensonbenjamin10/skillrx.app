import { useCallback, useState } from 'react';
import { useSession } from '../../../../session/context';
import { isNetworkError } from '../../../../states/failure';

/** Transcripts read this session, so one opened once still opens offline (board "Reader with media offline"). */
const kept = new Map<string, string>();

export type TranscriptState = { status: 'closed' } | { status: 'loading' } | { status: 'open'; text: string } | { status: 'failed'; offline: boolean };

/** A video's transcript (R1-30, our text, never the host's): fetched when the doctor opens it, then kept. */
export function useTranscript(topic: string, id: string): { state: TranscriptState; toggle: () => void } {
  const { client } = useSession();
  const key = `${topic}/${id}`;
  const [state, setState] = useState<TranscriptState>({ status: 'closed' });
  const toggle = useCallback(() => {
    if (state.status === 'open' || state.status === 'loading') return setState({ status: 'closed' });
    const text = kept.get(key);
    if (text !== undefined) return setState({ status: 'open', text });
    setState({ status: 'loading' });
    client.media.transcript({ topic, id }).then(
      (r) => {
        kept.set(key, r.text);
        setState((s) => (s.status === 'loading' ? { status: 'open', text: r.text } : s));
      },
      (e: unknown) => setState((s) => (s.status === 'loading' ? { status: 'failed', offline: isNetworkError(e) } : s)),
    );
  }, [client, key, state.status, topic, id]);
  return { state, toggle };
}
