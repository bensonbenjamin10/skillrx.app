import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useSession } from '../../../session/context';
import { useWhenBackOnline } from '../../../network/useOnline';
import { createPassStore } from './picturePass';

let store: ReturnType<typeof createPassStore> | null = null;

/** The doctor's media pass, shared by pictures and Listen's files (`/media/listen/…`, the same pass, R1-25). */
export const mediaPassStore = (fetchPass: Parameters<typeof createPassStore>[0]) => (store ??= createPassStore(fetchPass));

export interface PicturePass {
  /** The pass, once known. */
  pass: string | null;
  /** It could not be fetched: the picture shows its "not downloaded" box. Asked again when the device is back online. */
  failed: boolean;
  /** A picture was refused with `bad` (it expired while the reader stayed open): fetch a new one. */
  renew: (bad: string) => void;
}

/**
 * The pass this doctor's pictures load with (pictures are for signed-in doctors only). A pass is asked again when the
 * app or tab comes back to the front with less than 12 hours left on it, and when a picture is refused with it.
 */
export function usePicturePass(): PicturePass {
  const { client, doctor } = useSession();
  mediaPassStore(() => client.media.pass());
  const doctorId = doctor?.id ?? '';
  const [state, setState] = useState<{ pass: string | null; failed: boolean }>(() => ({ pass: store!.peek(doctorId), failed: false }));
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!doctorId) return;
    let live = true;
    store!.get(doctorId).then(
      (pass) => live && setState((s) => (s.pass === pass && !s.failed ? s : { pass, failed: false })),
      () => live && setState((s) => ({ pass: s.pass, failed: true })),
    );
    return () => {
      live = false;
    };
  }, [doctorId, attempt]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active' && doctorId && !store!.peek(doctorId)) setAttempt((n) => n + 1);
    });
    return () => sub.remove();
  }, [doctorId]);
  useWhenBackOnline(() => setAttempt((n) => n + 1), state.failed);
  const renew = useCallback((bad: string) => {
    store!.drop(bad);
    setAttempt((n) => n + 1);
  }, []);
  return { ...state, renew };
}
