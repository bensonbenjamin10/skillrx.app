import { font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * Rx's line at the top of the player (boards ListenCheck*, ListenStates2): the Rx mark and what the voice is saying or
 * asking ("Tap your answer. I'll wait.", "You have five minutes of free reading left today."). Read out by a screen
 * reader as it changes.
 */
export function RxSays({ line }: { line: string }) {
  const t = useReaderTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.mark, { backgroundColor: t.teal }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={[styles.rx, { color: t.onAccent }]}>Rx</Text>
      </View>
      <Text accessibilityLiveRegion="polite" style={[styles.line, { color: t.onFloat }]}>
        {line}
      </Text>
    </View>
  );
}

const MARK = space.xl;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  mark: { width: MARK, height: MARK, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  rx: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  line: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
