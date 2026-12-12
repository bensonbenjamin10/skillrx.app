import { color } from '@skillrx/tokens';
import { StyleSheet, View } from 'react-native';
import type { StepMark } from './view';

export type RailMarkKind = StepMark;

/**
 * A step's mark on the Path's rail (boards Path*): a week with reading in it a filled circle with a tick; this week a
 * filled dot in a halo; a week ahead an empty ring; a week behind with nothing read a small grey dot, so it is never
 * taken for a week still to come; the mock a small flag. Drawing only: the step's words say the same.
 */
export function RailMark({ kind }: { kind: RailMarkKind }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {kind === 'read' ? (
        <View style={[styles.round, styles.read]}>
          <View style={styles.tick} />
        </View>
      ) : kind === 'here' ? (
        <View style={styles.halo}>
          <View style={[styles.round, styles.read]} />
        </View>
      ) : kind === 'open' ? (
        <View style={[styles.round, styles.open]} />
      ) : kind === 'empty' ? (
        <View style={styles.empty} />
      ) : (
        <View style={styles.flag}>
          <View style={styles.pole} />
          <View style={styles.cloth} />
        </View>
      )}
    </View>
  );
}

/** The rail's gutter: the halo's width, so every mark sits on one line down the card. */
export const RAIL_WIDTH = 28;
const SIZE = 20;

const styles = StyleSheet.create({
  box: { width: RAIL_WIDTH, height: RAIL_WIDTH, alignItems: 'center', justifyContent: 'center' },
  round: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  read: { backgroundColor: color.teal },
  halo: { width: RAIL_WIDTH, height: RAIL_WIDTH, borderRadius: RAIL_WIDTH / 2, backgroundColor: color.tealTint, alignItems: 'center', justifyContent: 'center' },
  open: { borderWidth: 1.5, borderColor: color.control, backgroundColor: color.surface },
  empty: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.control },
  tick: { width: 5, height: 9, marginTop: -2, borderRightWidth: 2, borderBottomWidth: 2, borderColor: color.onAccent, transform: [{ rotate: '45deg' }] },
  flag: { width: 14, height: 16, flexDirection: 'row' },
  pole: { width: 1.5, height: 16, backgroundColor: color.textSecondary },
  cloth: { width: 9, height: 7, marginTop: 1, borderWidth: 1.5, borderLeftWidth: 0, borderColor: color.textSecondary },
});
