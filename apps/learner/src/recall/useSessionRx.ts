import type { RecallSessionRxResponse } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../session/context';

/**
 * Rx's sentence on today's slips for the done screen (board RecallDone2; GET /v1/recall/sessions/:id/rx), read once the
 * session is done. Nothing waits on it: it is added under the done screen when it comes, and a failure leaves it out.
 */
export function useSessionRx(sessionId: string | null, done: boolean): RecallSessionRxResponse | null {
  const { client } = useSession();
  const [rx, setRx] = useState<RecallSessionRxResponse | null>(null);
  useEffect(() => {
    if (!sessionId || !done) return;
    let live = true;
    client.recallRx
      .sessionRx({ id: sessionId })
      .then((r) => live && setRx(r))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, sessionId, done]);
  return rx && (rx.line || rx.reread.length) ? rx : null;
}
