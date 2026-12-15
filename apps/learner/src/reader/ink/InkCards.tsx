import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AsWrittenSheet } from './AsWrittenSheet';
import { ChangedInkCard } from './ChangedInkCard';
import { useInkTarget } from './focus';
import { FreeInkCard } from './FreeInkCard';
import { useInk } from './InkContext';
import type { InkSettle } from './settle';

/**
 * After a block's words: her ink on it that changed (dimmed, Delete and Keep it), ink on a block the note no longer
 * has that stood here (dimmed, Delete only), and, after a section's last block, the section's free ink in one card
 * (M4). The first card is where focus may land after a Delete or Keep it in the section (L4).
 */
export function InkCards({ block }: { block: string }) {
  const ink = useInk();
  const [seeing, setSeeing] = useState(false);
  const target = useInkTarget(block);
  const dimmed = ink?.plan.dimmed.get(block);
  const removed = ink?.plan.removed.get(block);
  const card = ink?.plan.cards.get(block);
  if (!ink || (!dimmed && !removed && !card)) return null;
  const { ratios } = ink.plan;
  const settleOf = (ids: readonly string[]) => (how: InkSettle) => ink.settle(block, ids, how);
  return (
    <View style={styles.list}>
      {dimmed ? <ChangedInkCard lines={dimmed} ratios={ratios} settle={settleOf(dimmed.map((l) => l.id))} target={target} /> : null}
      {removed ? <ChangedInkCard lines={removed} ratios={ratios} settle={settleOf(removed.map((l) => l.id))} gone target={dimmed ? undefined : target} /> : null}
      {card ? <FreeInkCard lines={card} ratios={ratios} onSee={() => setSeeing(true)} target={dimmed || removed ? undefined : target} /> : null}
      <AsWrittenSheet lines={seeing ? card ?? null : null} ratios={ratios} onClose={() => setSeeing(false)} />
    </View>
  );
}

const styles = StyleSheet.create({ list: { gap: 12, marginTop: 12 } });
