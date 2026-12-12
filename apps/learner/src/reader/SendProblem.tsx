import { StatePanel } from '@skillrx/ui';
import { useOnline } from '../network/useOnline';
import { readerPalette, useReaderTheme } from './theme';

/**
 * An answer that did not reach the server (board "States", "Error · answer didn't send"). The pick is kept on the device
 * for this doctor (`waitingStore`: it outlives a closed note or a restarted app, up to the newest eight). Offline it is
 * not an error to act on: it waits, and the reader sends it by itself once the network is back or the note reopens.
 * It sits inside the question's card, so it is as wide as the card.
 */
export function SendProblem({ onRetry, gone = false }: { onRetry: () => void; gone?: boolean }) {
  const t = useReaderTheme();
  const online = useOnline();
  // The topic or question is no longer there (404): the pick cannot be saved, and is not sent again by itself.
  if (gone) return <StatePanel fill title="Couldn’t save your answer" body="This question has changed since you answered it." palette={readerPalette(t)} actions={[{ label: 'Try again', onPress: onRetry }]} />;
  if (!online) return <StatePanel fill announce="status" title="Your pick is kept on this device" body="It’s sent by itself when you’re back." palette={readerPalette(t)} />;
  return (
    <StatePanel
      fill
      title="Couldn’t save your answer"
      body="Your pick is kept on this device. Try again, or it’s sent the next time you open this note."
      palette={readerPalette(t)}
      actions={[{ label: 'Try again', onPress: onRetry }]}
    />
  );
}
