import type { RxSource } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/** "From your note:" and one chip for each section Rx used; a tap opens that section. No page numbers. */
export function RxSources({ label, sources, onGo }: { label: string; sources: readonly RxSource[]; onGo: (s: RxSource) => void }) {
  const t = useReaderTheme();
  if (sources.length === 0) return null;
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: t.muted }]}>{label}</Text>
      {sources.map((s, i) => (
        <Pressable
          key={`${s.topic.slug}|${s.block}|${i}`}
          accessibilityRole="button"
          accessibilityLabel={`Open ${s.label} in ${s.topic.title}`}
          hitSlop={10}
          onPress={() => onGo(s)}
          style={({ pressed }) => [styles.chip, { backgroundColor: t.tealTint }, pressed && styles.pressed]}
        >
          <Text numberOfLines={1} style={[styles.text, { color: t.tealText }]}>{s.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  label: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: 17 },
  chip: { minHeight: 24, maxWidth: '100%', justifyContent: 'center', paddingHorizontal: 8, borderRadius: 6 },
  text: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: 18 },
  pressed: { opacity: 0.7 },
});
