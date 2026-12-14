import { font, readerTheme, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { LitPin, PIN_DOT, PIN_FACE, PIN_HIT } from './LitPin';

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
  /** The label Rx is showing (board Rx2PicturePhone): its pin is filled teal inside two rings, with Rx's tag beside it. */
  lit?: string | null;
  /** The labels the doctor has kept (board KeepLook): each pin stands in a yellow ring. */
  kept?: ReadonlySet<string>;
}

const HIT = PIN_HIT;
const DOT = PIN_DOT;

/** A labelled picture's numbered pins (board "Reader with media: a labelled image"), each a 44-point target. */
export function LabelPins({ labels, width, height, shown, onPin, lit, kept }: Props) {
  const t = useReaderTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {labels.map((l, i) => {
        const open = shown(l.id);
        const on = lit === l.id;
        const mine = kept?.has(l.id) ? <View style={styles.kept} /> : null;
        // The dot sits on its point (kept inside the picture); the 44-point target around it may run past the edge.
        const at = { left: l.x * width - HIT / 2, top: l.y * height - HIT / 2 };
        // The tag sits below the pin, towards the middle of the picture, so it is never cut by the picture's edge.
        const dot = on ? (
          <LitPin n={i + 1} kept={mine} tag={{ above: l.y > 0.8, left: l.x > 0.7 }} />
        ) : (
          <>
            {mine}
            <View style={[styles.dot, { borderColor: mine ? PIN_FACE : t.teal }]}>
              <Text style={styles.n}>{i + 1}</Text>
            </View>
          </>
        );
        if (on)
          return (
            <View key={l.id} accessible accessibilityRole="image" accessibilityLabel={`Label ${i + 1}, ${l.text}. Rx is showing you this one.${mine ? ' Kept.' : ''}`} style={[styles.hit, styles.over, at]}>
              {dot}
            </View>
          );
        return onPin && !open ? (
          <Pressable key={l.id} accessibilityRole="button" accessibilityLabel={`Label ${i + 1}, hidden. Reveal it`} onPress={() => onPin(l.id)} style={[styles.hit, at]}>
            {dot}
          </Pressable>
        ) : (
          <View key={l.id} accessible accessibilityLabel={`Label ${i + 1}, ${l.text}${mine ? '. Kept' : ''}`} style={[styles.hit, at]}>
            {dot}
          </View>
        );
      })}
    </View>
  );
}

/** A pin's number is dark on its white face in every theme, so it reads on any image. */
const PIN_INK = '#0F1B2D';

/** The doctor's yellow round a kept pin: 4 px of it outside the pin, inside a 1 px edge. The same in every theme, as the pin is. */
const KEPT = DOT + 10;

const styles = StyleSheet.create({
  hit: { position: 'absolute', width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  over: { zIndex: 1 },
  kept: { position: 'absolute', width: KEPT, height: KEPT, borderRadius: KEPT / 2, left: (HIT - KEPT) / 2, top: (HIT - KEPT) / 2, borderWidth: 1, backgroundColor: readerTheme.paper.keptTab, borderColor: readerTheme.paper.keptEdge },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2, backgroundColor: PIN_FACE, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: PIN_INK },
});
