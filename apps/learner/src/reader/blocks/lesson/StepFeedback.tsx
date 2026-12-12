import type { Span } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { Rich } from '../Rich';

/**
 * What a checked step says: "Right" (teal) with why the answer is right, or "Not quite" (amber) with why this answer is
 * wrong. Announced politely, so a screen reader hears the verdict without losing its place.
 */
export function StepFeedback({ right, title, why }: { right: boolean; title: string; why: readonly Span[] | string | undefined }) {
  const t = useReaderTheme();
  const spans = typeof why === 'string' ? [{ text: why }] : why;
  const said = `${title}. ${(spans ?? []).map((s) => s.text).join('')}`;
  // A live region that appears already full is often not read (and iOS has none): say the verdict once it shows.
  useEffect(() => AccessibilityInfo.announceForAccessibility(said), [said]);
  return (
    <View style={[styles.box, { backgroundColor: right ? t.tealTint : t.amberTint, borderColor: right ? t.tealLine : t.amber }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: right ? t.tealText : t.amberText }]}>
        {title}
      </Text>
      {spans?.length ? <Rich spans={spans} style={[styles.why, { color: t.body }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: radius.md, padding: 12, gap: 4 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  why: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
