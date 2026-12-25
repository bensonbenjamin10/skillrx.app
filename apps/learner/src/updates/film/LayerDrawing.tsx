import { FILM_H, FILM_W, type FilmLayer } from '@skillrx/contracts';
import { memo } from 'react';
import Svg from 'react-native-svg';
import { ShapeView } from '../drawing/shapes';
import { countTo } from './countTo';
import { useCount } from './useCount';

/** Layers drawn as one picture. A number that counts goes up from 0 as its layer comes in. */
export const LayerDrawing = memo(function LayerDrawing({ layers, scale, playing, still }: { layers: readonly FilmLayer[]; scale: number; playing: boolean; still: boolean }) {
  const counts = layers.some((l) => l.shapes.some((s) => s.kind === 'text' && s.count));
  const k = useCount(counts && !still, layers[0]!.after ?? 0, playing);
  return (
    <Svg width={FILM_W * scale} height={FILM_H * scale} viewBox={`0 0 ${FILM_W} ${FILM_H}`} style={{ overflow: 'visible' }}>
      {layers.flatMap((l) => l.shapes.map((s, i) => <ShapeView key={`${l.id}${i}`} shape={s} say={s.kind === 'text' && s.count ? countTo(s.say, k) : undefined} />))}
    </Svg>
  );
});
