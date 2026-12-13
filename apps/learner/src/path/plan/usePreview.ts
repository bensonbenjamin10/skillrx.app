import type { PreviewWeeksBody, WeeksPreview } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { network } from '../../network/status';
import { useSession } from '../../session/context';
import { failedWrite } from '../../me/weeks/useWeeksWrite';

export type PreviewLoad = { state: 'idle' } | { state: 'loading' } | { state: 'ready'; preview: WeeksPreview } | { state: 'failed'; text: string; offline: boolean; moved: boolean };

/** A tap on a chip waits this long, so a quick second tap asks once. */
const SETTLE_MS = 150;

/**
 * Rx's answer to the question on screen (`POST /v1/path/weeks/preview`): asked again whenever the body changes, the
 * last answer kept while the next one is on its way (so the line never blanks between taps), an answer to an older
 * body dropped. Null body: nothing to ask yet. Writes nothing.
 */
export function usePreview(body: PreviewWeeksBody | null, attempt = 0): PreviewLoad {
  const { client } = useSession();
  const [load, setLoad] = useState<PreviewLoad>({ state: 'idle' });
  const key = body ? JSON.stringify(body) : null;
  const asked = useRef(0);

  useEffect(() => {
    if (!key) return setLoad({ state: 'idle' });
    const n = ++asked.current;
    setLoad((l) => (l.state === 'ready' ? l : { state: 'loading' }));
    const id = setTimeout(() => {
      client.path
        .previewWeeks(JSON.parse(key) as PreviewWeeksBody)
        .then(({ preview }) => n === asked.current && setLoad({ state: 'ready', preview }))
        .catch((e: unknown) => {
          if (n !== asked.current) return;
          const online = network.online();
          const f = failedWrite(e, online);
          setLoad({ state: 'failed', text: f.text, offline: !online, moved: f.reread });
        });
    }, SETTLE_MS);
    return () => clearTimeout(id);
  }, [client, key, attempt]);
  return load;
}
