import { useMemo } from 'react';
import { useSession } from '../../../session/context';
import { inkSaverFor } from './inkSaver';
import type { InkSaver } from './saver';

/** The signed-in doctor's ink saver (one for the app); none while nobody is signed in. */
export function useInkSaver(): InkSaver | null {
  const { client, doctor } = useSession();
  const id = doctor?.id;
  return useMemo(() => (id ? inkSaverFor(client, id) : null), [client, id]);
}
