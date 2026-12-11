import { color, font, space, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Rx speaking: the teal mark and a bubble (boards "Goal", "Onboarding (web)"). `mark={false}` keeps the indent for
 * a follow-up line without repeating the mark; `large` is the web size.
 */
export function RxSays({ children, mark = true, large }: { children: ReactNode; mark?: boolean; large?: boolean }) {
  const size = large ? 36 : 32;
  return (
    <View style={styles.row}>
      <View style={[styles.mark, { width: size, height: size, borderRadius: large ? 11 : 10 }, !mark && styles.hidden]}>
        {mark ? <Text style={styles.markText}>Rx</Text> : null}
      </View>
      <View style={[styles.bubble, large && styles.large]}>
        <Text style={[styles.text, large && styles.textLarge]}>{children}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  mark: { backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  hidden: { backgroundColor: 'transparent' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.small.size },
  bubble: {
    flexShrink: 1,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.line,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  large: { maxWidth: 440, paddingVertical: space.md, paddingHorizontal: space.lg, borderTopRightRadius: 18, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  textLarge: { fontSize: type.body.size, lineHeight: type.body.line },
});
