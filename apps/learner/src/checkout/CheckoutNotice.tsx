import { StatePanel } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { elapsedLabel, NOTICE_COPY, noticeFor } from './model';
import { PlansNotice } from './PlansNotice';
import { storeWords, type StoreOs } from './storeWords';
import type { SubscribePhase } from './useSubscribe';

/**
 * The payment states on the plans (board "States"): UPI pending ("Waiting for your UPI app to confirm", checking with
 * a running clock; the doctor may keep reading) and failed ("You weren't charged", Try again, Use another method).
 * A doctor whose store plan renews is told so instead of paying twice. Nothing for any other phase: a doctor who
 * closed the checkout cancelled, which is not an error. Restore purchases (R1-160) has its own: found (the server
 * confirming, with the running check), still confirming after the wait (Try again), nothing to restore, and failed with
 * Try again, drawn as the board's compact centred notices (`PlansNotice`). Drawn inside the plans' own card, so
 * unframed. A store plan that belongs to another SkillRx account is a compact notice too, with no Try again: the buy
 * button stays below it and the Restore link restores again (design pass F1).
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
  if (kind === 'restoreFound') return <PlansNotice {...w.found} chip={`Checking · ${elapsedLabel(now - (since ?? now))}`} />;
  // Waited too long for the server (review M2): the built "confirming" words, and Try again restores again.
  if (kind === 'restoreSlow') return <PlansNotice {...NOTICE_COPY.storePending} action={{ label: 'Try again', onPress: onRestore }} />;
  if (kind === 'restoreNothing') return <PlansNotice {...w.nothing} />;
  if (kind === 'restoreFailed') return <PlansNotice announce="alert" {...w.restoreFailed} action={{ label: 'Try again', onPress: onRestore }} />;
  if (kind === 'pending')
    return <StatePanel framed={false} announce="status" {...NOTICE_COPY.pending} chip={`Checking · ${elapsedLabel(now - (since ?? now))}`} />;
  if (kind === 'storePending')
    return <StatePanel framed={false} announce="status" {...NOTICE_COPY.storePending} chip={`Checking · ${elapsedLabel(now - (since ?? now))}`} />;
  // Design pass F1: the compact notice with no Try again; the buy button stays below it and the link restores again.
  if (kind === 'otherAccount') return <PlansNotice announce="alert" {...NOTICE_COPY.otherAccount} />;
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
