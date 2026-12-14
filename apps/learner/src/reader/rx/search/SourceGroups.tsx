import type { RxSource } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { RxSourceChip } from '../RxSourceChip';
import { sourceGroups } from './searchThread';

/**
 * The sections Rx used when asked of all her notes (board AskSearchAnswer*, rule 14): one group for each note, in the
 * order Rx used them, "From <note>" on its own line and that note's chips under it, wrapping. The same form for one note or several.
 */
export function SourceGroups({ sources, onGo }: { sources: readonly RxSource[]; onGo: (s: RxSource) => void }) {
  const t = useReaderTheme();
  const groups = sourceGroups(sources);
  if (groups.length === 0) return null;
  return (
    <View style={styles.all}>
      {groups.map((g) => (
        <View key={g.topic.slug} style={styles.group}>
          <Text style={[styles.label, { color: t.muted }]}>{`From ${g.topic.title}`}</Text>
          <View style={styles.chips}>
            {g.sources.map((s, i) => (
              <RxSourceChip key={`${s.block}|${i}`} source={s} onGo={onGo} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: 10 },
  group: { gap: 6 },
  label: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: 17 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
});
