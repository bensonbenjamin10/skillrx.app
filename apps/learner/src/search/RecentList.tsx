import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SEARCH_RX } from '../reader/rx/search';

/** A clock drawn without an icon font: a ring and two hands. */
function Clock() {
  return (
    <View style={styles.clock} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.hand} />
      <View style={[styles.hand, styles.hand2]} />
    </View>
  );
}

/** Search's start (board SearchStartPhone): her recent searches, "Clear", and a line on how Search looks. */
export function RecentList({ words, onPick, onClear }: { words: readonly string[]; onPick: (w: string) => void; onClear: () => void }) {
  return (
    <View style={styles.root}>
      {words.length ? (
        <View>
          <View style={styles.head}>
            <Text accessibilityRole="header" aria-level={2} style={styles.headText}>
              Recent searches
            </Text>
            <Button variant="link" label="Clear" accessibilityLabel="Clear recent searches" onPress={onClear} />
          </View>
          {words.map((w) => (
            <Pressable key={w} accessibilityRole="button" accessibilityLabel={`Search for ${w}`} onPress={() => onPick(w)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <Clock />
              <Text style={styles.word} numberOfLines={1}>
                {w}
              </Text>
              <Text style={styles.chev} aria-hidden>
                ›
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Text style={styles.line}>{`Search looks for your words first, then for what they mean. ${SEARCH_RX.start}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.xl },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  headText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48, borderBottomWidth: 1, borderBottomColor: color.border },
  pressed: { opacity: 0.7 },
  clock: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.6, borderColor: color.muted },
  hand: { position: 'absolute', left: 5.6, top: 2, width: 1.6, height: 5, backgroundColor: color.muted },
  hand2: { top: 5.4, left: 6, width: 4, height: 1.6 },
  word: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  chev: { fontFamily: font.ui, fontSize: type.body.size, color: color.muted },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
});
