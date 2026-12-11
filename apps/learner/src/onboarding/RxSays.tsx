import { color, font, space, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Rx speaking: the teal mark and a bubble (boards "Goal", "Onboarding (web)"). `mark={false}` keeps the indent for
 * a follow-up line without repeating the mark; `large` is the web size.
 */
export function RxSays({ children, mark = true, large }: { children: ReactNode; mark?: boolean; large?: boolean }) {
  return (
    <View style={styles.row}>
      <RxMark size={32} hidden={!mark} />
      <View style={[styles.bubble, large && styles.large]}>
        <Text style={[styles.text, large && styles.textLarge]}>{children}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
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
