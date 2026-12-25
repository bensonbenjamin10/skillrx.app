import type { PublicPathPreview } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { paramsOf, type StartDraft } from './draft';
import { startError } from './errors';

export type PublicPlan =
  | { state: 'loading'; last: PublicPathPreview | null }
  | { state: 'error'; message: string; last: PublicPathPreview | null }
  | { state: 'ready'; plan: PublicPathPreview; stale: boolean };

/** The options before a stage is chosen: the default plan's (the site's first plan), which carries them. */
let options: PublicPathPreview | null = null;
/** The last plan this device was shown, so going back and forth between steps never flashes a loader. */
let shown: PublicPathPreview | null = null;

/**
 * Her plan from the public preview (no account, nothing saved): the server's words for her answers. While a new
 * answer's plan is on its way the last one stays, marked stale. With no stage yet it is the default plan, for its
 * options.
 */
export function usePublicPlan(d: StartDraft): PublicPlan & { retry: () => void } {
  const { client } = useSession();
  const params = paramsOf(d);
  const key = params ? [params.segment, params.specialtyId, params.residencyYear, params.examId, params.minutes, d.date ?? ''].join('/') : '';
  const [attempt, setAttempt] = useState(0);
  const first = params ? shown : options;
  const [plan, setPlan] = useState<PublicPlan>(first ? { state: 'ready', plan: first, stale: !!params } : { state: 'loading', last: null });
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    let live = true;
    const ask = params ? client.publicSite.pathPreviewFor(params, d.date ? { date: d.date } : undefined) : client.publicSite.pathPreview();
    setPlan((p) => (p.state === 'ready' ? { ...p, stale: lastKey.current !== key } : p));
    ask
      .then((r) => {
        if (!live) return;
        lastKey.current = key;
        if (params) shown = r;
        else options = r;
        setPlan({ state: 'ready', plan: r, stale: false });
      })
      .catch((e: unknown) => {
        if (!live) return;
        setPlan((p) => ({ state: 'error', message: startError(e), last: p.state === 'ready' ? p.plan : p.last }));
      });
    return () => {
      live = false;
    };
    // `params` is rebuilt every render; `key` is what it says.
  }, [client, key, attempt]);

  return { ...plan, retry: () => setAttempt((n) => n + 1) };
}
