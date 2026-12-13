import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/**
 * One group on the deletion screens: a small heading ("What is deleted") over a sentence or a short list. The heading
 * is a level-2 header for a screen reader; the list's dots are drawing only.
 */
export function Group({ title, text, lines }: { title: string; text?: string; lines?: readonly string[] }) {
  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" aria-level={2} style={styles.title}>{title}</Text>
      {text ? <Text style={styles.text}>{text}</Text> : null}
      {lines?.map((l) => (
        <View key={l} style={styles.line}>
          <Text style={styles.dot} aria-hidden accessibilityElementsHidden importantForAccessibility="no">•</Text>
          <Text style={[styles.text, styles.fill]}>{l}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: space.xxl, gap: space.xs },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  line: { flexDirection: 'row', gap: space.sm },
  dot: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  fill: { flex: 1 },
});
