import { useEffect, useState } from 'react';
import { useSession } from '../../../session/context';
import { createPassStore } from './picturePass';

let store: ReturnType<typeof createPassStore> | null = null;

/**
 * The pass this doctor's pictures load with (pictures are for signed-in doctors only): `pass` once known, `failed`
 * when it could not be fetched (the picture then shows its "not downloaded" box). `retry` asks again.
 */
export function usePicturePass(): { pass: string | null; failed: boolean; retry: () => void } {
  const { client, doctor } = useSession();
  store ??= createPassStore(() => client.media.pass());
  const doctorId = doctor?.id ?? '';
  const [state, setState] = useState<{ pass: string | null; failed: boolean }>(() => ({ pass: store!.peek(doctorId), failed: false }));
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!doctorId) return;
    let live = true;
    store!.get(doctorId).then(
      (pass) => live && setState((s) => (s.pass === pass && !s.failed ? s : { pass, failed: false })),
      () => live && setState((s) => ({ pass: s.pass, failed: s.pass === null })),
    );
    return () => {
      live = false;
    };
  }, [doctorId, attempt]);
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
