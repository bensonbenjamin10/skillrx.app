import { Button } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { useSession } from '../session/context';
import { useStartRecall } from './useStartRecall';

/**
 * "Do your 6 due cards now · free" on the limit sheet (board "Limit"): recall is never metered, so a doctor whose free
 * reading is used up can still do today's cards. The count is Today's (read only, never opens the session); with none
 * due, or while it loads, nothing is shown. `onLeave` closes the sheet before recall opens.
 */
export function DueCardsButton({ open, onLeave }: { open: boolean; onLeave: () => void }) {
  const { client } = useSession();
  const [due, setDue] = useState(0);
  const { starting, start } = useStartRecall();
  useEffect(() => {
    if (!open) return;
    let live = true;
    void client.path
      .today()
      .then((r) => live && setDue(r.today?.recall?.cards ?? 0))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, open]);
  if (!due) return null;
  return (
    <Button
      variant="secondary"
      busy={starting}
      label={starting ? 'Starting…' : `Do your ${due} due ${due === 1 ? 'card' : 'cards'} now · free`}
      onPress={() => {
        onLeave();
        void start();
      }}
    />
  );
}
