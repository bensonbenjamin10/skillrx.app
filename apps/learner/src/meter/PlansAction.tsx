import { color, font, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text } from 'react-native';
import { CheckoutNotice } from '../checkout/CheckoutNotice';
import { sheetParts } from '../checkout/restore';
import type { FootLines, StoreOs } from '../checkout/storeWords';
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
  /**
   * The doctor's open plan that no store bills ("Yearly · paid until 11 Dec 2027"; review H1): drawn in place of the
   * buy button, which would start a second store plan over it. Null: no such plan.
   */
  held: string | null;
  foot: FootLines | null;
}

/**
 * The plans' action area (boards "States" and "Store purchase"): the phase's notice, the buy button and the lines under
 * it, in the order the boards draw them. Nothing to restore and a failed restore keep the button below their notice;
 * a plan the store found replaces it while the server confirms.
 */
export function PlansAction({ subscribe, os, label, canPress, onBuy, showButton, held, foot }: Props) {
  const { phase } = subscribe;
  const parts = sheetParts(phase);
  return (
    <>
      {parts.notice ? <CheckoutNotice phase={phase} os={os} onRetry={subscribe.retry} onRestore={subscribe.restore} /> : null}
      {held && showButton ? <Text style={styles.held}>{held}</Text> : null}
      {parts.button && showButton && !held ? <Button label={label} busy={phase.kind === 'busy'} disabled={!canPress || parts.buttonDisabled} onPress={onBuy} /> : null}
      {parts.payLines && foot ? <PlansFoot {...foot} /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  held: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.tealText, textAlign: 'center' },
});
