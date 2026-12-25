import type { Role } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../../session/context';

/** Each doctor's role, once read in this run of the app. The server decides again on every admin call. */
const roles = new Map<string, Role>();

/** Whether the signed-in doctor is an admin: undefined until known (or while `on` is false and nothing asked yet). */
export function useIsAdmin(on = true): boolean | undefined {
  const { client, doctor } = useSession();
  const id = doctor?.id ?? null;
  const [, setRead] = useState(0);
  const role = id ? roles.get(id) : undefined;
  useEffect(() => {
    if (!on || !id || role) return;
    let live = true;
    client.identity.me().then(
      (me) => {
        roles.set(me.id, me.role);
        if (live) setRead((n) => n + 1);
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [client, id, role, on]);
  return role && role === 'admin';
}
