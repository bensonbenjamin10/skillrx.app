import { Sheet } from '@skillrx/ui';
import type { ReactNode } from 'react';

/**
 * Ask Rx over Search on a phone and on a tablet held upright (rules 2, 3): the one `Sheet` on the app's light surface.
 * A phone's opens high at once; upright, its top holds at 96 and it grows down as the thread grows, then scrolls
 * inside. ✕, a tap on the dimmed Search, Back and Esc close it; Search is as she left it.
 */
export function SearchAskRxSheet({ open, onClose, onGone, children }: { open: boolean; onClose: () => void; onGone?: () => void; children: ReactNode }) {
  return (
    <Sheet open={open} onClose={onClose} onDismiss={onGone} ownClose tall steps closeLabel="Close Ask Rx" accessibilityLabel="Ask Rx">
      {children}
    </Sheet>
  );
}
