import { Sheet } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { useReaderTheme } from '../theme';

/** Ask Rx over the note on a phone, and wherever there is no room for it beside the note: the one `Sheet`, in the reading theme. */
export function AskRxSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const t = useReaderTheme();
  return (
    <Sheet open={open} onClose={onClose} ownClose closeLabel="Close Ask Rx" accessibilityLabel="Ask Rx" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
      {children}
    </Sheet>
  );
}
