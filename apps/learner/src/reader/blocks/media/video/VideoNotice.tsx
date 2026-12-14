import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../../theme';
import { useArrival } from './useArrival';

/**
 * An amber row under a part's player (board ClipStates): "Offline. Plays when you're online." with Try again, or a
 * YouTube part scrubbed away, "Outside the checked part." with "Back to 12:40". Its action sits at the right. It is said
 * as it appears, on every platform (review M3).
 */
export function VideoNotice({ words, action, actionLabel, onAction, inset }: { words: string; action: string; actionLabel: string; onAction: () => void; inset: number }) {
  const t = useReaderTheme();
  const said = useArrival(words);
  return (
    <View style={{ paddingHorizontal: inset }}>
      <Text accessibilityLiveRegion="polite" style={styles.hidden}>
        {said}
      </Text>
      <View style={[styles.row, { backgroundColor: t.amberTint, borderColor: t.amberLine }]}>
        <Text style={[styles.words, { color: t.amberText }]}>{words}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={actionLabel} onPress={onAction} style={styles.action}>
          <Text style={[styles.actionText, { color: t.amberText }]}>{action}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: radius.md, paddingLeft: 12, paddingRight: 4 },
  words: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, paddingVertical: 8 },
  action: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: 8 },
  hidden: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
  actionText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
});
