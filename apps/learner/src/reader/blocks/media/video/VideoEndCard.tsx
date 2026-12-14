import { font, radius, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../../../theme';

/**
 * A part has played to its end (board ClipEndPhone, ClipStates "YouTube, the part has ended"): our card takes the
 * player's place, so YouTube's suggestions never show. A check mark, "That's the part for this section.", where it
 * played, and Replay | Keep reading (teal).
 */
export function VideoEndCard({ width, height, line, onReplay, onDone }: { width: number; height: number; line: string; onReplay: () => void; onDone: () => void }) {
  const t = useReaderTheme();
  const colors = readerButtons(t);
  return (
    <View style={[styles.card, { width, height, backgroundColor: t.surface, borderColor: t.border }]} accessibilityLiveRegion="polite">
      <View style={[styles.tick, { backgroundColor: t.tealTint }]}>
        <Text style={[styles.mark, { color: t.tealText }]} importantForAccessibility="no" accessibilityElementsHidden>
          ✓
        </Text>
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>
        That’s the part for this section.
      </Text>
      <Text style={[styles.line, { color: t.muted }]}>{line}</Text>
      <View style={styles.buttons}>
        <Button variant="secondary" size="md" label="Replay" accessibilityLabel="Replay the part" onPress={onReplay} colors={colors} style={styles.button} />
        <Button variant="primary" size="md" label="Keep reading" onPress={onDone} colors={colors} style={styles.button} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 16 },
  tick: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  mark: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22, textAlign: 'center' },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 8, alignSelf: 'stretch', justifyContent: 'center' },
  button: { flex: 1, maxWidth: 160 },
});
