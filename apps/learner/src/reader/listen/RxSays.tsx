import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * Rx's line at the top of the player (boards ListenCheck*, ListenStates2): the Rx mark and what the voice is saying or
 * asking ("Tap your answer. I'll wait.", "You have five minutes of free reading left today."). Read out by a screen
 * reader as it changes: a live region on Android and the web, an announcement on iOS, where VoiceOver ignores live
 * regions (review L3). `light`: on a light card (Listen's limit card, board "Free reading used"; UX U7). `action`: a
 * word at the line's end (Undo after "Added to Watch later.", board ListenMedia; R1-163), in the light teal that reads
 * on the player's dark float in every theme.
 */
export function RxSays({ line, tone = 'dark', action }: { line: string; tone?: 'dark' | 'light'; action?: { label: string; onPress: () => void } }) {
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
      {action ? (
        <Pressable accessibilityRole="button" accessibilityLabel={action.label} onPress={action.onPress} style={styles.action}>
          <Text style={[styles.actionText, { color: tone === 'light' ? t.tealText : color.tealLine }]}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const MARK = space.xl;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  mark: { width: MARK, height: MARK, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  rx: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  action: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  line: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
