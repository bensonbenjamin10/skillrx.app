import { ApiCallError } from '@skillrx/api-client';
import type { PreviewWeeksBody, WeeksPreview } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { network } from '../../network/status';
import { useSession } from '../../session/context';
import { isNetworkError } from '../../states/failure';

/**
 * `fresh`: the answer is to the body on screen now. A ready answer to an earlier body is kept for its words while the
 * next is on its way (the line never blanks between taps), but nothing may act on it (review of R1-143, H1).
 */
export type PreviewLoad =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'ready'; preview: WeeksPreview; fresh: boolean }
  | { state: 'failed'; text: string; cause: 'offline' | 'moved' | 'stale' | 'other' };

/** A tap on a chip waits this long, so a quick second tap asks once. */
const SETTLE_MS = 150;

export const PREVIEW_OFFLINE = 'You’re offline. Your plan hasn’t changed.';
export const PREVIEW_MOVED = 'Your plan changed on another device, so this preview is out of date.';
export const PREVIEW_STALE = 'What you picked to read first is no longer waiting. Pick again.';
export const PREVIEW_FAILED = 'Rx couldn’t work that out this time. Your plan hasn’t changed.';

/** Why a preview or an Apply failed, from the typed code: offline, the settings moved, the first pick went, or else. */
export function previewFailure(e: unknown, online: boolean): { text: string; cause: 'offline' | 'moved' | 'stale' | 'other' } {
  if (isNetworkError(e) && !online) return { text: PREVIEW_OFFLINE, cause: 'offline' };
  if (e instanceof ApiCallError && e.code === 'PLAN_CHANGED') return { text: PREVIEW_MOVED, cause: 'moved' };
  if (e instanceof ApiCallError && e.code === 'WEEKS_STALE') return { text: PREVIEW_STALE, cause: 'stale' };
  return { text: PREVIEW_FAILED, cause: 'other' };
}

/**
 * Rx's answer to the question on screen (`POST /v1/path/weeks/preview`): asked again whenever the body or `attempt`
 * changes, an answer to an older ask dropped, and nothing set after the screen has gone. Null body: nothing to ask
 * yet. Writes nothing.
 */
export function usePreview(body: PreviewWeeksBody | null, attempt = 0): PreviewLoad {
  const { client } = useSession();
  const [load, setLoad] = useState<PreviewLoad>({ state: 'idle' });
  const key = body ? JSON.stringify(body) : null;
  const asked = useRef(0);

  useEffect(() => {
    const n = ++asked.current;
    if (!key) {
      setLoad({ state: 'idle' });
      return;
    }
    setLoad((l) => (l.state === 'ready' ? { ...l, fresh: false } : { state: 'loading' }));
    const id = setTimeout(() => {
      client.path
        .previewWeeks(JSON.parse(key) as PreviewWeeksBody)
        .then(({ preview }) => n === asked.current && setLoad({ state: 'ready', preview, fresh: true }))
        .catch((e: unknown) => n === asked.current && setLoad({ state: 'failed', ...previewFailure(e, network.online()) }));
    }, SETTLE_MS);
    return () => {
      clearTimeout(id);
      // A later ask, or the screen gone: an answer still on its way is dropped.
      asked.current += 1;
    };
  }, [client, key, attempt]);
  return load;
}
