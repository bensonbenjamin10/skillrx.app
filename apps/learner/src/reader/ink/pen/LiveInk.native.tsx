import { Canvas, Circle, DashPathEffect, Path } from '@shopify/react-native-skia';
import { LOOP_DASH, LOOP_WIDTH } from '../lasso/look';
import { useEffect, useReducer, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { inkPath } from '../engine';
import { HIGHLIGHTER_OPACITY, inkColour } from '../paint';
import { ERASER_RADIUS } from './hit';
import type { PenLive } from './live';
import type { PenMode } from './mode';
import { widthPx } from './stroke';

/** The hover dot's radius (PenStates: a small dot where the pen will land). */
const HOVER_DOT = 3;

/**
 * The line under the pen as it is drawn, and the hover dot (R1-167, iOS and Android): one Skia canvas over the whole
 * reader, painted at most once a frame from `PenLive`, never taking a touch. A lifted stroke is drawn by its block's
 * ink layer from then on. The pen sends window px; this canvas measures where it sits in the window.
 *
 * The canvas is made once, the first time a pen comes near or the tools open, and kept until Done (review M3): a
 * canvas made per stroke or per hover costs frames and can miss the first points. It is see-through (`opaque` off, a
 * TextureView on Android), so it never shows as a dark box over the note.
 */
export function LiveInk({ live, mode }: { live: PenLive; mode: PenMode }) {
  const t = useReaderTheme();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const [, paint] = useReducer((n: number) => n + 1, 0);
  const near = useRef(false);
  useEffect(() => {
    let frame = 0;
    const stop = live.subscribe(() => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), paint()));
    });
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, [live]);
  const { stroke, hover } = live.get();
  if (stroke || hover) near.current = true;
  useEffect(() => {
    if (!mode.open) near.current = !!live.get().stroke;
  }, [mode.open, live]);
  const shift = (p: { x: number; y: number }) => ({ x: p.x - at.x, y: p.y - at.y });
  const pts = stroke ? stroke.points.slice(0, stroke.n).map(shift) : [];
  const tip = pts[pts.length - 1];
  const dot = hover ? shift(hover) : null;
  const dotColour = mode.tool === 'highlighter' ? t.penHighlighter : mode.tool === 'eraser' ? t.muted : mode.tool === 'lasso' ? t.ink : inkColour(t, mode.colour);
  return (
    <View
      ref={ref}
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={() => ref.current?.measureInWindow((x, y) => setAt((was) => (was.x === x && was.y === y ? was : { x, y })))}
    >
      {/* No canvas over the reader until a pen is near or the tools are open; then one, kept. */}
      {mode.open || near.current ? (
      <Canvas style={styles.canvas} opaque={false} android={{ surfaceType: 'TextureView' }} pointerEvents="none">
        {stroke?.tool === 'lasso' && pts.length ? (
          <Path path={inkPath(pts)} style="stroke" color={stroke.colour} strokeWidth={LOOP_WIDTH} strokeCap="round" strokeJoin="round">
            <DashPathEffect intervals={LOOP_DASH} />
          </Path>
        ) : stroke && stroke.tool !== 'eraser' && stroke.tool !== 'lasso' && pts.length ? (
          <Path path={inkPath(pts)} style="stroke" color={stroke.colour} strokeWidth={widthPx(stroke.tool)} strokeCap="round" strokeJoin="round" opacity={stroke.tool === 'highlighter' ? HIGHLIGHTER_OPACITY : 1} />
        ) : null}
        {stroke?.tool === 'eraser' && tip ? <Circle cx={tip.x} cy={tip.y} r={ERASER_RADIUS} style="stroke" strokeWidth={1.5} color={t.muted} /> : null}
        {dot && !stroke ? (mode.tool === 'eraser' ? <Circle cx={dot.x} cy={dot.y} r={ERASER_RADIUS} style="stroke" strokeWidth={1.5} color={dotColour} /> : <Circle cx={dot.x} cy={dot.y} r={HOVER_DOT} color={dotColour} />) : null}
      </Canvas>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ canvas: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'transparent' } });
