import { color, font, radius, readerTheme, type } from '@skillrx/tokens';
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
  /** The label Rx is showing (board Rx2PicturePhone): its pin is filled teal inside two rings, with Rx's tag beside it. */
  lit?: string | null;
  /** The labels the doctor has kept (board KeepLook): each pin stands in a yellow ring. */
  kept?: ReadonlySet<string>;
}

const HIT = 44;
const DOT = 28;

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
        const dot = on ? (
          <>
            <View style={[styles.ring, styles.outer]} />
            {/* Kept while Rx is still showing it: the doctor's yellow takes the inner ring's place, under Rx's pin. */}
            {mine ?? <View style={[styles.ring, styles.inner]} />}
            <View style={[styles.dot, styles.lit]}>
              <Text style={[styles.n, styles.litN]}>{i + 1}</Text>
            </View>
            {/* The tag sits below the pin, towards the middle of the picture, so it is never cut by the picture's edge. */}
            <View style={[styles.tag, l.y > 0.8 ? styles.tagAbove : styles.tagBelow, l.x > 0.7 ? styles.tagLeft : styles.tagRight]}>
              <Text style={styles.tagText}>Rx</Text>
            </View>
          </>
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

/** A pin sits on the picture, not the page: a white face and dark number in every theme, so it reads on any image. */
const PIN_FACE = '#FFFFFF';
const PIN_INK = '#0F1B2D';

/** Rx's own teal on a picture, the same in every theme (as the pins' white): the picture is not the page. */
const RX = color.teal;
const RING_OUT = 52;
const RING_IN = 40;
/** The doctor's yellow round a kept pin: 4 px of it outside the pin, inside a 1 px edge. The same in every theme, as the pin is. */
const KEPT = DOT + 10;

const styles = StyleSheet.create({
  hit: { position: 'absolute', width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  over: { zIndex: 1 },
  ring: { position: 'absolute', backgroundColor: RX },
  outer: { width: RING_OUT, height: RING_OUT, borderRadius: RING_OUT / 2, left: (HIT - RING_OUT) / 2, top: (HIT - RING_OUT) / 2, opacity: 0.18 },
  inner: { width: RING_IN, height: RING_IN, borderRadius: RING_IN / 2, left: (HIT - RING_IN) / 2, top: (HIT - RING_IN) / 2, opacity: 0.3 },
  kept: { position: 'absolute', width: KEPT, height: KEPT, borderRadius: KEPT / 2, left: (HIT - KEPT) / 2, top: (HIT - KEPT) / 2, borderWidth: 1, backgroundColor: readerTheme.paper.keptTab, borderColor: readerTheme.paper.keptEdge },
  lit: { backgroundColor: RX, borderColor: RX },
  litN: { color: PIN_FACE },
  tag: { position: 'absolute', paddingVertical: 2, paddingHorizontal: 8, borderRadius: radius.pill, backgroundColor: RX },
  tagBelow: { top: HIT / 2 + 20 },
  tagAbove: { bottom: HIT / 2 + 20 },
  tagRight: { left: HIT / 2 + 24 },
  tagLeft: { right: HIT / 2 + 24 },
  tagText: { fontFamily: font.headingBold, fontSize: type.small.size, lineHeight: type.small.line, color: PIN_FACE },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2, backgroundColor: PIN_FACE, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: PIN_INK },
});
