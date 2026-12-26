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
  /** Try again after a payment or a restore that did not go through. */
  onRetry: () => void;
  /** False while the store's prices are not there (the store not reached), and wherever no plan button is drawn. */
  showButton: boolean;
  /**
   * The doctor's open plan that no store bills ("Yearly · paid until 11 Dec 2027"; review H1): drawn in place of the
   * buy button, which would start a second store plan over it, in browse and at the limit (review M3). Null: no such
   * plan, or none to show (the store not reached).
   */
  held: string | null;
  foot: FootLines | null;
  /** The button is outlined, under a Recall that leads (the limit with cards due, rule 5). */
  outlined?: boolean;
}

/**
 * The plans' action area (boards "States", "Store purchase" and the limit's SheetStates): the phase's notice, the buy button and the lines under
 * it, in the order the boards draw them. Nothing to restore and a failed restore keep the button below their notice;
 * a plan the store found replaces it while the server confirms.
 */
export function PlansAction({ subscribe, os, label, canPress, onBuy, onRetry, showButton, held, foot, outlined }: Props) {
  const { phase } = subscribe;
  const parts = sheetParts(phase);
  return (
    <>
      {parts.notice ? <CheckoutNotice phase={phase} os={os} onRetry={onRetry} onRestore={subscribe.restore} /> : null}
      {held ? <Text style={styles.held}>{held}</Text> : null}
      {parts.button && showButton && !held ? <Button label={label} variant={outlined ? 'secondary' : 'primary'} colors={outlined ? QUIET : undefined} busy={phase.kind === 'busy'} disabled={!canPress || parts.buttonDisabled} onPress={onBuy} /> : null}
      {parts.payLines && foot ? <PlansFoot {...foot} /> : null}
    </>
  );
}

/** The outlined plan button reads in ink on a grey edge (board SheetStates), quieter than Recall above it. */
const QUIET = { text: color.ink, outline: color.control };

const styles = StyleSheet.create({
  held: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.tealText, textAlign: 'center' },
});
