import { font, radius, readerTheme, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const t = readerTheme.paper;

/** A white card at the foot of an update with its small heading ("In your notes", "Next update"). */
export function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.box}>
      <Text accessibilityRole="header" aria-level={2} style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: radius.card, overflow: 'hidden' },
  title: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 20, color: t.secondary },
});
