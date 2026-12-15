import { Canvas, DashPathEffect, Path } from '@shopify/react-native-skia';
import { useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { inkPath } from '../engine';
import type { Signal } from '../pen/store';
import { LOOP_DASH, LOOP_WASH_OPACITY, LOOP_WIDTH } from './look';
import { boundsOf } from './loop';
import type { LassoShown } from './useLasso';

/** Room round the loop's box for its line. */
const PAD = 4;

/**
 * The loop on the note after she lifts the pen (R1-169, iOS and Android; boards PenLassoTablet, PenLassoStates): a thin
 * dashed line in the reader's ink, closed, with a faint wash inside when it caught something. Drawn inside the pen's
 * surface, in its px, so it scrolls with the note; a canvas only as big as the loop, taking no touch.
 */
export function LassoLoop({ shown }: { shown: Signal<LassoShown | null> }) {
  const t = useReaderTheme();
  const s = useSyncExternalStore(shown.subscribe, shown.get);
  const b = s ? boundsOf(s.loop) : null;
  if (!s || !b) return null;
  const d = `${inkPath(s.loop.map((p) => ({ x: p.x - b.x + PAD, y: p.y - b.y + PAD })))} Z`;
  const box = { left: b.x - PAD, top: b.y - PAD, width: b.width + 2 * PAD, height: b.height + 2 * PAD };
  return (
    <View pointerEvents="none" style={[styles.box, box]}>
      <Canvas style={StyleSheet.absoluteFill} opaque={false} android={{ surfaceType: 'TextureView' }} pointerEvents="none">
        {s.pill.kind === 'actions' ? <Path path={d} style="fill" color={t.ink} opacity={LOOP_WASH_OPACITY} /> : null}
        <Path path={d} style="stroke" color={t.ink} strokeWidth={LOOP_WIDTH} strokeJoin="round">
          <DashPathEffect intervals={LOOP_DASH} />
        </Path>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute' } });
