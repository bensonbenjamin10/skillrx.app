import { color, font, openNotes, type } from '@skillrx/tokens';
import { StyleSheet, Text, View, type Animated } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Wipe } from './Wipe';

const RATIO = 92 / 300;
const LEFT = 58;
const CURVE = 'M58 74L66 70 74 20 86 68 100 72 113 26 126 70 141 66 154 16 167 64 183 70 196 22 209 68 224 66 238 14 251 62 266 68 290 24';

/** The fever of the note a doctor meets first (Fever of unknown origin), drawing itself: evening spikes over 38.3 °C for three weeks. */
export function FeverChart({ draw, width }: { draw: Animated.Value; width: number }) {
  const height = Math.round(width * RATIO);
  const k = width / 300;
  return (
    <View style={[styles.box, { width, height }]}>
      <Svg width={width} height={height} viewBox="0 0 300 92">
        <Path d={`M${LEFT} 46H292`} stroke={openNotes.sand} strokeWidth={1.5} strokeDasharray="5 5" />
      </Svg>
      <Wipe on={draw} width={width} style={styles.over}>
        <Svg width={width} height={height} viewBox="0 0 300 92">
          <Path d={CURVE} stroke={openNotes.fever} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </Wipe>
      <Text allowFontScaling={false} style={[styles.word, { left: 8, top: 46 * k - 9 }]}>38.3 °C</Text>
      <Text allowFontScaling={false} style={[styles.word, { right: 10, bottom: 2 }]}>3 weeks</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 10, overflow: 'hidden', backgroundColor: openNotes.tile },
  over: { position: 'absolute', top: 0, left: 0 },
  word: { position: 'absolute', fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
