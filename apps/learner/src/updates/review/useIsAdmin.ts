import type { Role } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../../session/context';
import { forgetOnSignOut } from '../../session/signedOut';

interface Standing {
  role: Role;
  /** The last four digits of the number they signed in with. */
  number: string;
}
/** Each doctor's standing as last read, shown while it is read again. The server decides again on every admin call. */
const known = new Map<string, Standing>();
forgetOnSignOut(() => known.clear());

/**
 * The signed-in doctor's role and number: undefined until known (or while `on` is false and nothing asked yet). Read
 * again each time a page or the Me menu opens, so a doctor made an admin meanwhile is not refused on an old answer.
 */
export function useStanding(on = true): Standing | undefined {
  const { client, doctor } = useSession();
  const id = doctor?.id ?? null;
  const [, setRead] = useState(0);
  const standing = id ? known.get(id) : undefined;
  useEffect(() => {
    if (!on || !id) return;
    let live = true;
    client.identity.me().then(
      (me) => {
        known.set(me.id, { role: me.role, number: me.phone.slice(-4) });
        if (live) setRead((n) => n + 1);
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [client, id, on]);
  return standing;
}

/** Whether the signed-in doctor is an admin: undefined until known. */
export function useIsAdmin(on = true): boolean | undefined {
  const standing = useStanding(on);
  return standing && standing.role === 'admin';
}
