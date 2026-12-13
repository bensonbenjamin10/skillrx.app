import { color, font, radius, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  /** The pin's number. */
  n: number;
  /** The doctor's own ring, when they have kept this label: it takes the inner ring's place, under Rx's pin. */
  kept?: ReactNode;
  /** Where Rx's tag goes, towards the middle of the picture so its edge never cuts it. */
  tag: { above: boolean; left: boolean };
}

/** The pin's 44-point box, which the rings are placed in. */
export const PIN_HIT = 44;
export const PIN_DOT = 28;
/** A pin sits on the picture, not the page: a white face in every theme, so it reads on any image. */
export const PIN_FACE = '#FFFFFF';

/**
 * The label Rx is showing, on the picture (board Rx2PicturePhone; the design pass on PR 81, L3): the pin filled teal,
 * a 2 px white line round it, then two crisp rings, 6 px at 35% and 6 px more at 18%, and Rx's tag beside it. Rings,
 * not a glow: a glow is lost on a bright part of a film, and the white line holds the pin on a mid-tone one. Drawn
 * inside the pin's 44-point box, in the note and in the zoom alike.
 */
export function LitPin({ n, kept, tag }: Props) {
  return (
    <>
      <View style={[styles.ring, styles.outer]} />
      {kept ?? (
        <>
          <View style={[styles.ring, styles.inner]} />
          <View style={styles.line} />
        </>
      )}
      <View style={styles.dot}>
        <Text style={styles.n}>{n}</Text>
      </View>
      <View style={[styles.tag, tag.above ? styles.tagAbove : styles.tagBelow, tag.left ? styles.tagLeft : styles.tagRight]}>
        <Text style={styles.tagText}>Rx</Text>
      </View>
    </>
  );
}

/** Rx's own teal on a picture, the same in every theme (as the pins' white): the picture is not the page. */
const RX = color.teal;
const LINE = PIN_DOT + 4;
const RING_W = 6;
const RING_IN = LINE + RING_W * 2;
const RING_OUT = RING_IN + RING_W * 2;
const centred = (size: number) => ({ width: size, height: size, borderRadius: size / 2, left: (PIN_HIT - size) / 2, top: (PIN_HIT - size) / 2 });

const styles = StyleSheet.create({
  ring: { position: 'absolute', borderWidth: RING_W, borderColor: RX },
  outer: { ...centred(RING_OUT), opacity: 0.18 },
  inner: { ...centred(RING_IN), opacity: 0.35 },
  line: { position: 'absolute', ...centred(LINE), backgroundColor: PIN_FACE },
  dot: { width: PIN_DOT, height: PIN_DOT, borderRadius: PIN_DOT / 2, borderWidth: 2, backgroundColor: RX, borderColor: RX, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: PIN_FACE },
  tag: { position: 'absolute', paddingVertical: 2, paddingHorizontal: 8, borderRadius: radius.pill, backgroundColor: RX },
  tagBelow: { top: PIN_HIT / 2 + 20 },
  tagAbove: { bottom: PIN_HIT / 2 + 20 },
  tagRight: { left: PIN_HIT / 2 + 24 },
  tagLeft: { right: PIN_HIT / 2 + 24 },
  tagText: { fontFamily: font.headingBold, fontSize: type.small.size, lineHeight: type.small.line, color: PIN_FACE },
});
