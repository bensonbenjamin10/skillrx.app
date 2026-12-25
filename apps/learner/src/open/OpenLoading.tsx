import { space } from '@skillrx/tokens';
import { BONES, Skeleton } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';

/** A step's shapes while its choices come, clear of the title over them. */
export function OpenLoading({ label = 'Loading' }: { label?: string }) {
  return <View style={styles.box}><Skeleton bones={BONES.form} label={label} /></View>;
}

const styles = StyleSheet.create({ box: { marginTop: space.lg } });
