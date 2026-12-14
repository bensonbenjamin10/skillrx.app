import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { LitPin } from '../LitPin';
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
  /** The label Rx is showing: its pin is drawn as in the note, teal inside two rings with Rx's tag. */
  lit?: string | null;
}

const HIT = 44;
const DOT = 28;
/** Room kept between a name and the area's edge. */
const GUTTER = 8;

/**
 * A labelled picture's numbered pins over the zoomed picture (board "Picture zoom"): the same size at every zoom, at
 * their point of the picture; a pin panned out of the area is not drawn. Drawn only: in the viewer nothing is revealed.
 * The label Rx is showing is lit here too, so an answer that points at it is not lost on a doctor who has zoomed in.
 */
export function ZoomPins({ pins, view, fit, area, named, lit }: Props) {
  // Rx's tag keeps inside the picture, as in the note: the lower of the picture's own edge and the room's.
  const floor = Math.min(area.height, pointOnScreen({ x: 0.5, y: 1 }, view, fit, area).y);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pins.map((p, i) => {
        const at = pointOnScreen(p, view, fit, area);
        // A pin whose 44-point target would be cut by the edge is not drawn.
        if (at.x < HIT / 2 || at.y < HIT / 2 || at.x > area.width - HIT / 2 || at.y > area.height - HIT / 2) return null;
        const name = named(p.id);
        const on = lit === p.id;
        // A name goes on the side with more room, and is cut short with an ellipsis rather than by the edge.
        const flip = at.x > area.width / 2;
        const space = (flip ? at.x : area.width - at.x) - HIT / 2 - 6 - GUTTER;
        return (
          <View
            key={p.id}
            accessible
            accessibilityLabel={`${name ? `Label ${i + 1}, ${p.text}` : `Label ${i + 1}`}${on ? '. Rx is showing you this one.' : ''}`}
            style={[styles.pin, on && styles.over, { top: at.y - HIT / 2 }, flip ? { right: area.width - at.x - HIT / 2, flexDirection: 'row-reverse' } : { left: at.x - HIT / 2 }]}
          >
            <View style={styles.hit}>
              {on ? (
                <LitPin n={i + 1} tag={{ above: at.y > floor - HIT * 2, left: flip }} />
              ) : (
                <View style={styles.dot}>
                  <Text style={styles.n}>{i + 1}</Text>
                </View>
              )}
            </View>
            {name ? (
              <Text style={[styles.name, { maxWidth: space }]} numberOfLines={1}>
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
  over: { zIndex: 1 },
  hit: { width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2, borderColor: room.pinRing, backgroundColor: room.ink, alignItems: 'center', justifyContent: 'center' },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: room.pinInk },
  name: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: room.ink, backgroundColor: room.glass, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
});
