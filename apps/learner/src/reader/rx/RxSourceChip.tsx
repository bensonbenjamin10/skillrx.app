import type { RxSource } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from '../theme';

/** One section Rx used, as a chip (24 high, 10 of hit area around it); a tap opens that section. No page numbers. */
export function RxSourceChip({ source, onGo }: { source: RxSource; onGo: (s: RxSource) => void }) {
  const t = useReaderTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${source.label} in ${source.topic.title}`}
      hitSlop={10}
      onPress={() => onGo(source)}
      style={({ pressed }) => [styles.chip, { backgroundColor: t.tealTint }, pressed && styles.pressed]}
    >
      <Text numberOfLines={1} style={[styles.text, { color: t.tealText }]}>{source.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 24, maxWidth: '100%', justifyContent: 'center', paddingHorizontal: 8, borderRadius: 6 },
  text: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: 18 },
  pressed: { opacity: 0.7 },
});
