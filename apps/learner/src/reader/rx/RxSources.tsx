import type { RxSource } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { RxSourceChip } from './RxSourceChip';

/** "From your note:" and one chip for each section Rx used, on one wrapping line; a tap opens that section. */
export function RxSources({ label, sources, onGo }: { label: string; sources: readonly RxSource[]; onGo: (s: RxSource) => void }) {
  const t = useReaderTheme();
  if (sources.length === 0) return null;
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: t.muted }]}>{label}</Text>
      {sources.map((s, i) => (
        <RxSourceChip key={`${s.topic.slug}|${s.block}|${i}`} source={s} onGo={onGo} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  label: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: 17 },
});
