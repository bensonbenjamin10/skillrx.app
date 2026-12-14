import { StatePanel } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { elapsedLabel, NOTICE_COPY, noticeFor } from './model';
import { storeWords, type StoreOs } from './storeWords';
import type { SubscribePhase } from './useSubscribe';

/**
 * The payment states on the plans (board "States"): UPI pending ("Waiting for your UPI app to confirm", checking with
 * a running clock; the doctor may keep reading) and failed ("You weren't charged", Try again, Use another method).
 * A doctor whose store plan renews is told so instead of paying twice. Nothing for any other phase: a doctor who
 * closed the checkout cancelled, which is not an error. Restore purchases (R1-160) has its own three: found (the server
 * confirming, with the running check), nothing to restore, and failed with Try again. Drawn inside the plans' own card,
 * so unframed.
 */
export function CheckoutNotice({ phase, os, onRetry, onRestore }: { phase: SubscribePhase; os: StoreOs; onRetry: () => void; onRestore: () => void }) {
  const since = phase.kind === 'pending' ? phase.since : null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (since === null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [since]);

  const kind = noticeFor(phase);
  const w = storeWords(os);
  if (kind === 'restoreFound') return <StatePanel framed={false} announce="status" {...w.found} chip={`Checking · ${elapsedLabel(now - (since ?? now))}`} />;
  if (kind === 'restoreNothing') return <StatePanel framed={false} announce="status" {...w.nothing} />;
  if (kind === 'restoreFailed') return <StatePanel framed={false} announce="alert" {...w.restoreFailed} actions={[{ label: 'Try again', onPress: onRestore }]} />;
  if (kind === 'pending')
    return <StatePanel framed={false} announce="status" {...NOTICE_COPY.pending} chip={`Checking · ${elapsedLabel(now - (since ?? now))}`} />;
  if (kind === 'storePending')
    return <StatePanel framed={false} announce="status" {...NOTICE_COPY.storePending} chip={`Checking · ${elapsedLabel(now - (since ?? now))}`} />;
  if (kind === 'otherAccount')
    return <StatePanel framed={false} announce="alert" {...NOTICE_COPY.otherAccount} actions={[{ label: 'Try again', onPress: onRetry }]} />;
  if (kind === 'storeActive') return <StatePanel framed={false} announce="status" {...NOTICE_COPY.storeActive} />;
  if (kind === 'failed')
    return (
      <StatePanel
        framed={false}
        {...NOTICE_COPY.failed}
        actions={[
          { label: 'Try again', onPress: onRetry },
          // The gateway's checkout offers every method again (UPI, card, netbanking): another method is a new try.
          { label: 'Use another method', onPress: onRetry, kind: 'quiet' },
        ]}
      />
    );
  return null;
}
