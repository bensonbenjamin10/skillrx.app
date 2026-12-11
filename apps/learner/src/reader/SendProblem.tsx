import { StatePanel } from '@skillrx/ui';
import { useOnline } from '../network/useOnline';
import { readerPalette, useReaderTheme } from './theme';

/**
 * An answer that did not reach the server (board "States", "Error · answer didn't send"). The pick stays on the device.
 * Offline it is not an error to act on: it waits, and the reader sends it by itself once the network is back.
 */
export function SendProblem({ onRetry }: { onRetry: () => void }) {
  const t = useReaderTheme();
  const online = useOnline();
  if (!online) return <StatePanel announce="status" title="Your pick is kept on the device." body="It syncs when you're back." palette={readerPalette(t)} />;
  return (
    <StatePanel
      title="Couldn't save your answer."
      body="Your pick is kept on the device. Nothing is lost."
      palette={readerPalette(t)}
      actions={[{ label: 'Try again', onPress: onRetry }]}
    />
  );
}
