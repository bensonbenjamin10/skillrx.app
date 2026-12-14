import { StyleSheet, View } from 'react-native';
import { useReaderTheme } from './theme';

/** Where a section stands for the doctor: she is in it, has read it, or it is ahead. */
export type SectionState = 'here' | 'read' | 'ahead';

/**
 * A section's mark on the list's rail (board ReaderLayout, rule 4): the one solid dot is where the doctor is; a
 * section she has read takes an outlined tick; one ahead, a ring. Drawn, not typed (the app has no icon font), on the
 * row's own ground so the rail stops at its edge. Drawing only: the row's label says the same in words.
 */
export function SectionMark({ state, ground }: { state: SectionState; ground: string }) {
  const t = useReaderTheme();
  if (state === 'here') return <View style={[styles.mark, styles.here, { backgroundColor: t.teal, borderColor: ground }]} aria-hidden />;
  if (state === 'ahead') return <View style={[styles.mark, styles.ahead, { backgroundColor: ground, borderColor: t.ring }]} aria-hidden />;
  return (
    <View style={[styles.mark, styles.read, { backgroundColor: ground, borderColor: t.teal }]} aria-hidden>
      <View style={[styles.tick, { borderColor: t.teal }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  // A 12 dot inside a 3 px ring of the row's ground.
  here: { borderWidth: 3 },
  read: { borderWidth: 1.5 },
  // Smaller than a tick's circle: a 12 ring, centred on the rail by its margin.
  ahead: { width: 12, height: 12, borderRadius: 6, margin: 3, borderWidth: 1.5 },
  tick: { width: 5, height: 8, marginTop: -2, borderRightWidth: 1.5, borderBottomWidth: 1.5, transform: [{ rotate: '45deg' }] },
});
