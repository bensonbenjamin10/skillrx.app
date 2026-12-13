import { Sheet } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { useReaderTheme } from '../theme';

/**
 * Ask Rx over the note on a phone, and wherever there is no room for it beside the note: the one `Sheet`, in the reading
 * theme. `onGone`: the sheet has finished going away (closed, or stepped aside for a section or a walk).
 */
export function AskRxSheet({ open, onClose, onGone, children }: { open: boolean; onClose: () => void; onGone?: () => void; children: ReactNode }) {
  const t = useReaderTheme();
  return (
    <Sheet open={open} onClose={onClose} onDismiss={onGone} ownClose closeLabel="Close Ask Rx" accessibilityLabel="Ask Rx" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
      {children}
    </Sheet>
  );
}
