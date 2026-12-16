import { Button, type ButtonColors } from '@skillrx/ui';
import { recallLabel } from '../meter/limitView';
import { useStartRecall } from './useStartRecall';

/**
 * "Recall 8 cards now · free" at the limit (boards "Daily limit", rules 5, 4 and 11): recall is never metered, so a
 * doctor whose free reading is used up can still do today's cards. `due` is Today's count (read by the caller); with
 * none due nothing is shown. It leads, filled, wherever it shows (D-89). `onLeave` closes what it sits on (the sheet)
 * before recall opens.
 */
export function DueCardsButton({ due, onLeave, colors }: { due: number; onLeave?: () => void; colors?: Partial<ButtonColors> }) {
  const { starting, start } = useStartRecall();
  if (!due) return null;
  return (
    <Button
      busy={starting}
      colors={colors}
      label={starting ? 'Starting…' : recallLabel(due, true)}
      onPress={() => {
        onLeave?.();
        void start();
      }}
    />
  );
}
