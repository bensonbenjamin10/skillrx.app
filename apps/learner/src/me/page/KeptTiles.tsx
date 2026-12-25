import type { KeptResponse } from '@skillrx/contracts';
import { color, font, numerals, openNotes, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MeIcon, type MeIconName } from './MeIcon';
import { MeSection } from './MeSection';

interface Props {
  kept: KeptResponse | null;
  cardsDue: number | null;
  onList: (list: 'marks' | 'wrong') => void;
  onRetry: () => void;
}

/** What she kept, each a door: Saved, her marks by note, today's cards, and the questions she got wrong by note. */
export function KeptTiles({ kept, cardsDue, onList, onRetry }: Props) {
  const tiles: ReadonlyArray<{ icon: MeIconName; label: string; n: number | null; onPress: () => void }> = [
    { icon: 'saved', label: 'Saved', n: kept?.saved ?? null, onPress: () => router.push({ pathname: '/library', params: { view: 'saved' } }) },
    { icon: 'pencil', label: 'My marks', n: kept?.marks.total ?? null, onPress: () => onList('marks') },
    { icon: 'cards', label: 'Cards due', n: cardsDue, onPress: () => router.push('/recall') },
    { icon: 'wrong', label: 'Got wrong', n: kept?.wrong.total ?? null, onPress: () => onList('wrong') },
  ];
  return (
    <MeSection title="What you kept">
      <View style={styles.row}>
        {tiles.map((t) => {
          // A count that could not be read opens nothing it cannot promise; no cards due, nothing to rate.
          const off = t.n === null || (t.icon === 'cards' && t.n === 0);
          return (
            <Pressable
              key={t.label}
              accessibilityRole="button"
              accessibilityLabel={`${t.label}, ${t.n ?? 'not loaded'}`}
              accessibilityState={{ disabled: off }}
              disabled={off}
              onPress={t.onPress}
              style={({ pressed }) => [styles.tile, off && styles.off, pressed && styles.pressed]}
            >
              <MeIcon name={t.icon} tint={off ? color.muted : color.tealText} />
              <Text style={[styles.count, off && styles.quiet]} maxFontSizeMultiplier={1.4}>{t.n ?? '–'}</Text>
              <Text style={styles.label} maxFontSizeMultiplier={1.4}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {kept === null || cardsDue === null ? (
        <View style={styles.again}>
          <Text style={styles.failed}>Couldn’t load all of these.</Text>
          <Button variant="link" label="Try again" onPress={onRetry} />
        </View>
      ) : null}
    </MeSection>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1, minWidth: 0, alignItems: 'center', gap: 1, paddingVertical: 10, paddingHorizontal: 2, borderRadius: radius.lg, backgroundColor: openNotes.chartTint },
  off: { backgroundColor: color.frame },
  quiet: { color: color.muted },
  again: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  failed: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  pressed: { opacity: 0.7 },
  count: { fontFamily: font.headingBold, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, ...numerals },
  label: { textAlign: 'center', fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
});
