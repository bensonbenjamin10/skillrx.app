import { font, radius, space, type } from '@skillrx/tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * Rx's line at the top of the player (boards ListenCheck*, ListenStates2): the Rx mark and what the voice is saying or
 * asking ("Tap your answer. I'll wait.", "You have five minutes of free reading left today."). Read out by a screen
 * reader as it changes: a live region on Android and the web, an announcement on iOS, where VoiceOver ignores live
 * regions (review L3). `light`: on a light card (Listen's limit card, board "Free reading used"; UX U7).
 */
export function RxSays({ line, tone = 'dark' }: { line: string; tone?: 'dark' | 'light' }) {
  const t = useReaderTheme();
  useEffect(() => {
    if (Platform.OS === 'ios' && line) AccessibilityInfo.announceForAccessibility(line);
  }, [line]);
  return (
    <View style={styles.row}>
      <View style={[styles.mark, { backgroundColor: t.teal }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={[styles.rx, { color: t.onAccent }]}>Rx</Text>
      </View>
      <Text accessibilityLiveRegion="polite" style={[styles.line, { color: tone === 'light' ? t.ink : t.onFloat }]}>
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
