import { ApiCallError } from '@skillrx/api-client';
import type { RecallCard } from '@skillrx/contracts';
import { useCallback, useState } from 'react';
import { useSession } from '../session/context';
import { CARD_MENU } from './copy';

export interface RecallToast {
  text: string;
  action?: { label: string; onPress: () => void };
}

/**
 * The card's ⋯ menu (fix 5): "Set this card aside" takes the card out of the session at once and tells the server
 * (`POST /v1/cards/:id/suspend`), with Undo on the toast (`/unsuspend`); a failure puts the card back and says so.
 * "Report this card" sends `POST /v1/cards/:id/report`; the card stays for the doctor to rate.
 */
export function useCardMenu(setAside: (id: string) => void, takeBack: (id: string) => void) {
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<RecallToast | null>(null);
  // The card on screen changed under the doctor (set aside, or taken back with Undo): focus goes to its prompt, not
  // back to the top of the page with the control that went away.
  const [moved, setMoved] = useState(false);

  const undo = useCallback(
    (card: RecallCard) => {
      setMoved(true);
      takeBack(card.id);
      client.recall.unsuspendCard({ id: card.id }).catch(() => {
        setAside(card.id);
        setToast({ text: CARD_MENU.backFailed });
      });
    },
    [client, setAside, takeBack],
  );

  const aside = useCallback(
    (card: RecallCard) => {
      setMoved(true);
      setAside(card.id);
      client.recall
        .suspendCard({ id: card.id })
        .then(() => setToast({ text: CARD_MENU.aside, action: { label: 'Undo', onPress: () => undo(card) } }))
        .catch(() => {
          takeBack(card.id);
          setToast({ text: CARD_MENU.asideFailed });
        });
    },
    [client, setAside, takeBack, undo],
  );

  const report = useCallback(
    (card: RecallCard, check?: { reason: string; onDone: () => void }) => {
      client.recall
        .reportCard({ id: card.id }, check ? { reason: check.reason.slice(0, 500) } : {})
        .then(() => {
          check?.onDone();
          setToast({ text: check ? CARD_MENU.reportedCheck : CARD_MENU.reported });
        })
        .catch((e: unknown) => setToast({ text: e instanceof ApiCallError && e.code === 'RATE_LIMITED' ? CARD_MENU.reportLimited : CARD_MENU.reportFailed }));
    },
    [client],
  );

  const hideToast = useCallback(() => setToast(null), []);
  return { open, setOpen, toast, hideToast, aside, report, moved };
}
