import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AsWrittenSheet } from './AsWrittenSheet';
import { ChangedInkCard } from './ChangedInkCard';
import { FreeInkCard } from './FreeInkCard';
import type { BlockInk } from './useBlockInk';

/** After a block's words: her ink that cannot sit over them (a free-ink card) and ink on a changed section (dimmed). */
export function InkCards({ ink }: { ink: BlockInk }) {
  const [seeing, setSeeing] = useState(false);
  const { card, dimmed } = ink.sorted;
  if (!card.length && !dimmed.length) return null;
  return (
    <View style={styles.list}>
      {card.length ? <FreeInkCard lines={card} onSee={() => setSeeing(true)} /> : null}
      {dimmed.length ? <ChangedInkCard lines={dimmed} settle={ink.settle} /> : null}
      <AsWrittenSheet lines={seeing ? card : null} onClose={() => setSeeing(false)} />
    </View>
  );
}

const styles = StyleSheet.create({ list: { gap: 12, marginTop: 12 } });
