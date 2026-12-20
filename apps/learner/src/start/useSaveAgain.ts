import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useSession } from '../session/context';
import { clearStartDraft } from './draft';
import { finishStart, SAVE_AGAIN } from './finishStart';

export const NOT_SAVED = 'We couldn’t save your plan. Your answers are kept: check your connection and try again.';

/**
 * Signed in with her answers still owed (the save after the code failed): "Save my plan" saves them now, reading her
 * profile first again (finishStart), so a plan the server already holds is never overwritten.
 */
export function useSaveAgain() {
  const { client, doctor } = useSession();
  const inflight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const save = async () => {
    if (inflight.current || !doctor) return;
    inflight.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const { to, saved } = await finishStart(client, doctor.id);
      if (to === SAVE_AGAIN) setFailed(true);
      else {
        if (router.canDismiss()) router.dismissAll();
        router.replace(to);
        if (saved) clearStartDraft();
      }
    } finally {
      inflight.current = false;
      setBusy(false);
    }
  };
  return { save, busy, failed };
}
