import { StyleSheet, View } from 'react-native';

/** The player's main mark: two bars while playing (tap to pause), a triangle while paused (tap to play). */
export function PlayPauseIcon({ playing, color }: { playing: boolean; color: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {playing ? (
        <>
          <View style={[styles.bar, { backgroundColor: color }]} />
          <View style={[styles.bar, { backgroundColor: color }]} />
        </>
      ) : (
        <View style={[styles.triangle, { borderLeftColor: color }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 20, height: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  bar: { width: 4, height: 18, borderRadius: 1 },
  triangle: { marginLeft: 4, width: 0, height: 0, borderLeftWidth: 15, borderTopWidth: 9, borderBottomWidth: 9, borderTopColor: 'transparent', borderBottomColor: 'transparent' },
});
