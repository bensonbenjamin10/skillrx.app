import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { DueCardsButton } from '../recall/DueCardsButton';
import { READ_ON, RECALL_FREE } from './limitView';

/**
 * The top of the limit sheet when cards are due (board SheetStates, rule 5): "Recall 8 cards now · free" leads, filled,
 * with "Recall never uses your free minutes." under it, then the quiet divider "or read on with a plan" above the plans.
 */
export function LimitRecall({ due, onLeave }: { due: number; onLeave: () => void }) {
  return (
    <View style={styles.box}>
      <View style={styles.recall}>
        <DueCardsButton due={due} onLeave={onLeave} />
        <Text style={styles.small}>{RECALL_FREE}</Text>
      </View>
      <View style={styles.split}>
        <View style={styles.rule} />
        <Text style={styles.small}>{READ_ON}</Text>
        <View style={styles.rule} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.md },
  recall: { gap: space.xs },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
  split: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  rule: { flex: 1, height: 1, backgroundColor: color.border },
});
