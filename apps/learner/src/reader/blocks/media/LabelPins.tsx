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
  onPin: (id: string) => void;
}

const HIT = 44;
const DOT = 28;

/** A labelled picture's numbered pins (board "Reader with media: a labelled image"), each a 44-point target. */
export function LabelPins({ labels, width, height, shown, onPin }: Props) {
  const t = useReaderTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {labels.map((l, i) => (
        <Pressable
          key={l.id}
          accessibilityRole="button"
          accessibilityLabel={`Label ${i + 1}, ${shown(l.id) ? l.text : 'hidden'}`}
          onPress={() => onPin(l.id)}
          style={[styles.hit, { left: clamp(l.x * width - HIT / 2, width), top: clamp(l.y * height - HIT / 2, height) }]}
        >
          <View style={[styles.dot, { borderColor: t.teal, backgroundColor: shown(l.id) ? t.teal : PIN_FACE }]}>
            <Text style={[styles.n, { color: shown(l.id) ? t.onAccent : PIN_INK }]}>{i + 1}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const clamp = (at: number, size: number): number => Math.max(0, Math.min(size - HIT, at));

/** A pin sits on the picture, not the page: a white face and dark number in every theme, so it reads on any image. */
const PIN_FACE = '#FFFFFF';
const PIN_INK = '#0F1B2D';

const styles = StyleSheet.create({
  hit: { position: 'absolute', width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
});
