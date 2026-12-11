import { font, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';

/**
 * The explanation beside the note on tablet and web (boards "Reader, tablet", "Reader, web"). The panel is always
 * there, so opening an explanation never reflows the note under the doctor's eyes; empty, it says what it is for.
 */
export function ExplanationPanel({ children }: { children: ReactNode | null }) {
  const t = useReaderTheme();
  return (
    <View style={[styles.fill, { backgroundColor: t.panel }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {children ?? (
          <View style={styles.empty}>
            <Text style={[styles.title, { color: t.secondary }]}>Explanations open here</Text>
            <Text style={[styles.body, { color: t.muted }]}>Answer a quick check in the note and Rx shows why, beside the page, so you keep your place.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 20 },
  empty: { gap: 6, marginTop: 8 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  body: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
