import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useReaderTheme } from './theme';

/**
 * The explanation beside the note on tablet and web (boards "Reader, tablet", "Reader, web"). It appears with the first
 * explanation; until then its space is open page (`ReaderScreen` keeps the width), so the note never reflows.
 */
export function ExplanationPanel({ children }: { children: ReactNode }) {
  const t = useReaderTheme();
  return (
    <View style={[styles.fill, { backgroundColor: t.panel }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 20 },
});
