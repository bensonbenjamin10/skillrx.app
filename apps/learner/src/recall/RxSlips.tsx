import type { RecallSessionRxResponse } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Reread = RecallSessionRxResponse['reread'][number];

/**
 * Under the done screen (board RecallDone2): Rx's one sentence on the pattern of today's slips, and the blocks to
 * re-read, each opening the note at that block. It comes after the rest of the screen, so nothing above it moves.
 */
export function RxSlips({ rx, onOpen }: { rx: RecallSessionRxResponse; onOpen: (r: Reread) => void }) {
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <View style={styles.head}>
        <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
        <Text style={styles.line}>{rx.line ?? 'Two minutes on these closes today’s slips:'}</Text>
      </View>
      {rx.reread.map((r) => (
        <Pressable key={`${r.topicSlug}:${r.blockId}`} accessibilityRole="link" accessibilityLabel={`Re-read in ${r.topicTitle}${r.page ? `, ${r.page}` : ''}`} onPress={() => onOpen(r)} style={({ pressed }) => [styles.row, pressed && styles.dim]}>
          <Text numberOfLines={1} style={styles.rowText}>{`Re-read: ${r.topicTitle}`}</Text>
          <Text style={styles.rowMeta}>{`${r.page ? `${r.page} ` : ''}›`}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, padding: 14, gap: space.sm },
  head: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  mark: { width: 22, height: 22, borderRadius: 7, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { fontFamily: font.headingBold, fontSize: type.small.size, color: color.onAccent },
  line: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, borderTopWidth: 1, borderTopColor: color.border, paddingLeft: 32 },
  rowText: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.teal },
  rowMeta: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  dim: { opacity: 0.85 },
});
