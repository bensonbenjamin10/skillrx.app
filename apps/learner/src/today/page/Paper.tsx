import { color, openNotes } from '@skillrx/tokens';
import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/** Further than any head, gutter or pull: the page's scroller cuts it at the window's edges. */
const REACH = 1200;

/**
 * The warm paper under the head of Today, edge to edge whatever the page's own width. It stands behind the block it is
 * put in and runs up past the head; `foot` is where it ends: so far down that block, or so far under it.
 */
export function Paper({ foot }: { foot: { down: number } | { under: number } }) {
  const id = useId().replace(/\W/g, '');
  const place = 'down' in foot ? { height: REACH + foot.down } : { bottom: -foot.under };
  return (
    <View pointerEvents="none" style={[styles.paper, place]}>
      <Svg width="100%" height={FADE} style={styles.fade}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={openNotes.night[1]} />
            <Stop offset="1" stopColor={openNotes.night[2]} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height={FADE} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
const FADE = 420;

const styles = StyleSheet.create({
  paper: { position: 'absolute', top: -REACH, left: -REACH, right: -REACH, backgroundColor: openNotes.night[1], borderBottomWidth: 1, borderBottomColor: color.pageBorder },
  fade: { position: 'absolute', bottom: 0, left: 0 },
});
