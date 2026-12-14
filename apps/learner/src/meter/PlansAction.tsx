import { Button } from '@skillrx/ui';
import { CheckoutNotice } from '../checkout/CheckoutNotice';
import { sheetParts } from '../checkout/restore';
import type { StoreOs } from '../checkout/storeWords';
import type { Subscribe } from '../checkout/useSubscribe';
import { PlansFoot } from './PlansFoot';

interface Props {
  subscribe: Subscribe;
  os: StoreOs;
  /** What the buy button reads now ("Continue with Yearly", "Getting prices from the App Store…", "Checkout opens soon"). */
  label: string;
  /** The button can buy: a plan chosen, with a price this app can charge. */
  canPress: boolean;
  onBuy: () => void;
  /** False while the store's prices are not there (loading, or the store not reached): no button and no lines. */
  showButton: boolean;
  foot: { lines: string[]; links: boolean } | null;
}

/**
 * The plans' action area (boards "States" and "Store purchase"): the phase's notice, the buy button and the lines under
 * it, in the order the boards draw them. Nothing to restore and a failed restore keep the button below their notice;
 * a plan the store found replaces it while the server confirms.
 */
export function PlansAction({ subscribe, os, label, canPress, onBuy, showButton, foot }: Props) {
  const { phase } = subscribe;
  const parts = sheetParts(phase);
  return (
    <>
      {parts.notice ? <CheckoutNotice phase={phase} os={os} onRetry={subscribe.retry} onRestore={subscribe.restore} /> : null}
      {parts.button && showButton ? <Button label={label} busy={phase.kind === 'busy'} disabled={!canPress || parts.buttonDisabled} onPress={onBuy} /> : null}
      {parts.payLines && foot ? <PlansFoot {...foot} /> : null}
    </>
  );
}
