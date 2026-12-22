import type { SectionProgress } from '@skillrx/contracts';
import { color, readerTheme } from '@skillrx/tokens';
import { StyleSheet, View } from 'react-native';

/**
 * How far through a note she is (boards Main, ReaderPhone; the reader passes its theme's colours): one thin line cut into the note's own sections, each as long
 * as its reading time and filled as far as it is read. Drawing only: the words beside it say the minutes left.
 */
export function SectionLine({ progress, track = readerTheme.paper.track, fill = color.teal }: { progress: readonly Pick<SectionProgress, 'minutes' | 'read'>[]; track?: string; fill?: string }) {
  return (
    <View style={styles.line} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {progress.map((s, i) => (
        <View key={i} style={[styles.part, { flexGrow: Math.max(1, s.minutes), backgroundColor: track }]}>
          <View style={[styles.read, { width: `${Math.round(s.read * 100)}%`, backgroundColor: fill }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', gap: 3, height: 3 },
  part: { flexBasis: 0, height: 3 },
  read: { height: 3 },
});
