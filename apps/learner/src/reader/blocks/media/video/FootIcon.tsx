import { StyleSheet, View } from 'react-native';
import { PlayIcon } from './PlayIcon';
import { ZoomIcon } from '../ZoomIcon';

export type FootIconName = 'play' | 'pause' | 'captions' | 'sound' | 'muted' | 'fullscreen';

/**
 * The foot's marks drawn as shapes (the app has no icon font; boards ClipStates "Paused", "Chapters"): play, pause,
 * captions (a box with two lines), sound (a speaker; struck through when muted) and full screen (four corners). Decorative:
 * each button names itself.
 */
export function FootIcon({ name, tint }: { name: FootIconName; tint: string }) {
  if (name === 'play') return <PlayIcon size={18} tint={tint} />;
  if (name === 'fullscreen') return <ZoomIcon tint={tint} />;
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'pause' ? (
        <>
          <View style={[styles.bar, { left: 4, backgroundColor: tint }]} />
          <View style={[styles.bar, { right: 4, backgroundColor: tint }]} />
        </>
      ) : name === 'captions' ? (
        <View style={[styles.cc, { borderColor: tint }]}>
          <View style={[styles.ccLine, { backgroundColor: tint }]} />
          <View style={[styles.ccLine, styles.ccShort, { backgroundColor: tint }]} />
        </View>
      ) : (
        <>
          <View style={[styles.cone, { backgroundColor: tint }]} />
          <View style={[styles.horn, { borderRightColor: tint }]} />
          {name === 'muted' ? <View style={[styles.strike, { backgroundColor: tint }]} /> : <View style={[styles.wave, { borderColor: tint }]} />}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 16, height: 16 },
  bar: { position: 'absolute', top: 2, width: 3, height: 12, borderRadius: 1 },
  cc: { position: 'absolute', left: 1, top: 3, width: 14, height: 10, borderWidth: 1.5, borderRadius: 2, justifyContent: 'center', alignItems: 'center', gap: 1.5 },
  ccLine: { width: 8, height: 1.5 },
  ccShort: { width: 5 },
  cone: { position: 'absolute', left: 1, top: 5, width: 3, height: 6 },
  horn: { position: 'absolute', left: 1, top: 2, width: 0, height: 0, borderRightWidth: 6, borderTopWidth: 6, borderBottomWidth: 6, borderTopColor: 'transparent', borderBottomColor: 'transparent' },
  wave: { position: 'absolute', left: 8, top: 4, width: 6, height: 8, borderRightWidth: 1.5, borderRadius: 4 },
  strike: { position: 'absolute', left: 9, top: 7, width: 6, height: 1.5, transform: [{ rotate: '45deg' }] },
});
