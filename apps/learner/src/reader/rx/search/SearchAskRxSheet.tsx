import { Sheet } from '@skillrx/ui';
import type { ReactNode } from 'react';
import type { SearchRx } from './useSearchRx';

/**
 * Ask Rx over Search on a phone and on a tablet held upright (rules 2, 3): the one `Sheet` on the app's light surface.
 * A phone's opens high at once; upright, its top holds at 96 and it grows down as the thread grows, then scrolls
 * inside. ✕, a tap on the dimmed Search, Back and Esc close it; Search is as she left it.
 */
export function SearchAskRxSheet({ rx, onClosed, children }: { rx: SearchRx; onClosed?: () => void; children: ReactNode }) {
  const close = () => {
    rx.close();
    onClosed?.();
  };
  return (
    <Sheet open={rx.layer === 'open'} onClose={close} ownClose tall steps closeLabel="Close Ask Rx" accessibilityLabel="Ask Rx">
      {children}
    </Sheet>
  );
}
