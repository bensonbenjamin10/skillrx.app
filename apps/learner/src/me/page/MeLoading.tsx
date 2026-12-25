import { radius, space } from '@skillrx/tokens';
import { Skeleton, useMeLayout, type Bone } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';

const HEAD: readonly Bone[] = [{ h: 64, w: '70%', r: radius.xxl }];
const PLAN: readonly Bone[] = [{ h: 188, r: radius.xxl }, { h: 26, w: '40%' }, { h: 72, r: radius.md }];
const ROWS: readonly Bone[] = [{ h: 26, w: '40%' }, { h: 280, r: radius.xxl }];

/** Me's shapes at their real heights while it loads, in the columns the page will have. */
export function MeLoading() {
  const { columns, gapX, gapY } = useMeLayout();
  return (
    <View style={{ gap: columns === 1 ? space.lg : space.xxl }}>
      <Skeleton bones={HEAD} label="Loading your page" />
      <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[columns > 1 && styles.row, { gap: columns > 1 ? gapX : gapY }]}>
        <View style={columns > 1 && styles.column}><Skeleton bones={PLAN} label="" /></View>
        {Array.from({ length: Math.max(1, columns - 1) }, (_, i) => <View key={i} style={columns > 1 && styles.column}><Skeleton bones={ROWS} label="" /></View>)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row' }, column: { flex: 1, minWidth: 0 } });
