import { font, type } from '@skillrx/tokens';
import { RxMark, announceProps } from '@skillrx/ui';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

const WEB = Platform.OS === 'web';

/**
 * Who is acting and what it shows, at the head of Rx's strip (board Rx2ShowPhone): Rx's mark, the quiet line ("Rx is
 * showing you · 2 of 3") and the step's own words. A screen reader hears each change once. `oneLine`: the words are
 * kept to a line (the strip that only says how many places are marked); otherwise room is kept for two, so the strip
 * does not change height from one step to the next. `whole`: beside a line that is not Rx's (what was not kept), the
 * words are never cut: that line gives way first, and these go onto a second line before they lose their end.
 */
export function RxStripWords({ line, text, oneLine, whole }: { line: string; text: string; oneLine?: boolean; whole?: boolean }) {
  const t = useReaderTheme();
  const spoken = `${line}. ${text}`;
  useEffect(() => {
    if (!WEB) AccessibilityInfo.announceForAccessibility(spoken);
  }, [spoken]);
  return (
    <>
      <RxMark size={28} tint={t.teal} onTint={t.onAccent} />
      <View style={[styles.words, oneLine ? null : styles.two, whole && styles.whole]} {...announceProps('status', WEB)}>
        <Text style={[styles.line, { color: t.muted }]}>{line}</Text>
        <Text numberOfLines={whole ? 2 : oneLine ? 1 : undefined} style={[styles.text, { color: t.ink }]}>{text}</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  words: { flex: 1, minWidth: 0, gap: 1, justifyContent: 'center' },
  two: { minHeight: type.small.line + 1 + type.label.line * 2 },
  // Its own width first: what stands beside it gives way before these words do.
  whole: { flexBasis: 'auto' },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
});
