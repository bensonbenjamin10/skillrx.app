import { TERMS_VERSION, type Terms } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from '../session/context';

/** What the app shows until GET /v1/terms answers. If it is stale, verify says TERMS_OUTDATED and we refetch. */
const FALLBACK: Terms = { version: TERMS_VERSION, url: `https://skillrx.app/terms/${TERMS_VERSION}` };
export const PRIVACY_URL = 'https://skillrx.app/privacy';

/** The current terms from the server, so the version a doctor accepts is the one they were shown. */
export function useTerms(): { terms: Terms; reload: () => Promise<Terms> } {
  const { client } = useSession();
  const [terms, setTerms] = useState<Terms>(FALLBACK);
  const reload = useCallback(async () => {
    const t = await client.identity.terms();
    setTerms(t);
    return t;
  }, [client]);
  useEffect(() => {
    reload().catch(() => undefined);
  }, [reload]);
  return { terms, reload };
}
