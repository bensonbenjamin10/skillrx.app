import { ApiCallError } from '@skillrx/api-client';
import type { PublicPathPreview } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../session/context';
import { isClosed } from '../pickers/stages';
import { forgetStage, paramsOf, type StartDraft } from './draft';
import { startError } from './errors';

export type PublicPlan =
  | { state: 'loading'; last: PublicPathPreview | null }
  | { state: 'error'; message: string; last: PublicPathPreview | null }
  | { state: 'ready'; plan: PublicPathPreview; stale: boolean };

/** A plan as held here: with the answers it was made for. */
type Held = Exclude<PublicPlan, { state: 'ready' }> | { state: 'ready'; plan: PublicPathPreview; key: string };

/** The options before a stage is chosen: the default plan's (the site's first plan), which carries them. */
let options: PublicPathPreview | null = null;
/** The last plan this device was shown, so going back and forth between steps never flashes a loader. */
let shown: { plan: PublicPathPreview; key: string } | null = null;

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
  const [plan, setPlan] = useState<Held>(() => {
    if (params) return shown ? { state: 'ready', ...shown } : { state: 'loading', last: null };
    return options ? { state: 'ready', plan: options, key: '' } : { state: 'loading', last: null };
  });

  useEffect(() => {
    let live = true;
    const ask = params ? client.publicSite.pathPreviewFor(params, d.date ? { date: d.date } : undefined) : client.publicSite.pathPreview();
    ask
      .then((r) => {
        if (!live) return;
        if (params) shown = { plan: r, key };
        else options = r;
        setPlan({ state: 'ready', plan: r, key });
      })
      .catch(async (e: unknown) => {
        // Refused: if her stage has closed since she chose it (ADR-0050), no other try can work. Every step but the first
        // sends her to the first question once she has no stage.
        if (params && e instanceof ApiCallError && e.code === 'VALIDATION_FAILED') {
          const now = await client.publicSite.pathPreview().catch(() => null);
          if (live && now && isClosed(now.options, params.segment)) {
            options = now;
            return forgetStage();
          }
        }
        if (!live) return;
        setPlan((p) => ({ state: 'error', message: startError(e), last: p.state === 'ready' ? p.plan : p.last }));
      });
    return () => {
      live = false;
    };
    // `params` is rebuilt every render; `key` is what it says.
  }, [client, key, attempt]);

  const retry = () => setAttempt((n) => n + 1);
  // Told from the answers in hand, not from an effect: the very render she answers in already calls the old plan stale.
  return plan.state === 'ready' ? { state: 'ready', plan: plan.plan, stale: plan.key !== key, retry } : { ...plan, retry };
}
