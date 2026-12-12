import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { room } from './room';
import { pointOnScreen, type Size, type ZoomView } from './zoomMath';

export interface ZoomPin {
  id: string;
  x: number;
  y: number;
  text: string;
}

interface Props {
  pins: readonly ZoomPin[];
  view: ZoomView;
  fit: Size;
  area: Size;
  /** Whether a pin's name shows: the Labels switch, and in Test me only names already revealed in the note. */
  named: (id: string) => boolean;
}

const HIT = 44;
const DOT = 28;
/** Past this from the right edge a name is drawn to the pin's left, so it stays on screen. */
const FLIP = 200;

/**
 * A labelled picture's numbered pins over the zoomed picture (board "Picture zoom"): the same size at every zoom, at
 * their point of the picture; a pin panned out of the area is not drawn. Drawn only: in the viewer nothing is revealed.
 */
export function ZoomPins({ pins, view, fit, area, named }: Props) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pins.map((p, i) => {
        const at = pointOnScreen(p, view, fit, area);
        if (at.x < 8 || at.y < 8 || at.x > area.width - 8 || at.y > area.height - 8) return null;
        const name = named(p.id);
        const flip = at.x > area.width - FLIP;
        return (
          <View
            key={p.id}
            accessible
            accessibilityLabel={name ? `Label ${i + 1}, ${p.text}` : `Label ${i + 1}`}
            style={[styles.pin, { top: at.y - HIT / 2 }, flip ? { right: area.width - at.x - HIT / 2, flexDirection: 'row-reverse' } : { left: at.x - HIT / 2 }]}
          >
            <View style={styles.hit}>
              <View style={styles.dot}>
                <Text style={styles.n}>{i + 1}</Text>
              </View>
            </View>
            {name ? (
              <Text style={styles.name} numberOfLines={1}>
                {p.text}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pin: { position: 'absolute', height: HIT, flexDirection: 'row', alignItems: 'center', gap: 6 },
  hit: { width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2, borderColor: room.pinRing, backgroundColor: room.ink, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: room.pinInk },
  name: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: room.ink, backgroundColor: room.glass, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
});
