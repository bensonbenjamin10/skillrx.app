import { color, font, radius, space, type } from '@skillrx/tokens';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { Marked } from '../library/book/Marked';
import type { SearchRow } from './model';

/**
 * One result (boards SearchResults*): the kicker, the section's name, the passage with her words marked. A question
 * reads as its stem. The chosen one on two columns is lit teal, as the pane beside it shows it.
 */
export function ResultRow({ row, chosen, onPress }: { row: SearchRow; chosen?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!chosen }}
      accessibilityLabel={`${row.kicker}. ${row.title ? `${row.title}. ` : ''}${row.excerpt}`}
      onPress={onPress}
      // The web's ↑ ↓ find a row by its key (useResultKeys).
      {...(Platform.OS === 'web' ? { dataSet: { srow: row.key } } : null)}
      style={({ pressed }) => [styles.card, chosen && styles.chosen, pressed && styles.pressed]}
    >
      <Text style={[styles.kicker, row.kind === 'question' && styles.question]} numberOfLines={1}>
        {row.kicker}
      </Text>
      {row.title ? <Marked text={row.title} marks={row.titleMatches} style={styles.title} /> : null}
      {row.excerpt ? <Marked text={row.excerpt} marks={row.matches} style={row.title ? styles.excerpt : styles.stem} numberOfLines={row.title ? 3 : 4} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  chosen: { borderColor: color.teal, backgroundColor: color.tealTint },
  pressed: { opacity: 0.7 },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  question: { color: color.amberText },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  excerpt: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  stem: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
});
