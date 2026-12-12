import { font, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';

interface Pin {
  id: string;
  x: number;
  y: number;
  text: string;
}

interface Props {
  labels: readonly Pin[];
  /** The picture's box; a pin sits at its share of width and height. */
  width: number;
  height: number;
  shown: (id: string) => boolean;
  /** While the doctor tests themselves: a hidden pin reveals its label. Absent: the pins are drawn only. */
  onPin?: (id: string) => void;
}

const HIT = 44;
const DOT = 28;

/** A labelled picture's numbered pins (board "Reader with media: a labelled image"), each a 44-point target. */
export function LabelPins({ labels, width, height, shown, onPin }: Props) {
  const t = useReaderTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {labels.map((l, i) => {
        const open = shown(l.id);
        // The dot sits on its point (kept inside the picture); the 44-point target around it may run past the edge.
        const at = { left: l.x * width - HIT / 2, top: l.y * height - HIT / 2 };
        const dot = (
          <View style={[styles.dot, { borderColor: t.teal }]}>
            <Text style={styles.n}>{i + 1}</Text>
          </View>
        );
        return onPin && !open ? (
          <Pressable key={l.id} accessibilityRole="button" accessibilityLabel={`Label ${i + 1}, hidden. Reveal it`} onPress={() => onPin(l.id)} style={[styles.hit, at]}>
            {dot}
          </Pressable>
        ) : (
          <View key={l.id} accessible accessibilityLabel={`Label ${i + 1}, ${l.text}`} style={[styles.hit, at]}>
            {dot}
          </View>
        );
      })}
    </View>
  );
}

/** A pin sits on the picture, not the page: a white face and dark number in every theme, so it reads on any image. */
const PIN_FACE = '#FFFFFF';
const PIN_INK = '#0F1B2D';

const styles = StyleSheet.create({
  hit: { position: 'absolute', width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2, backgroundColor: PIN_FACE, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: PIN_INK },
});
