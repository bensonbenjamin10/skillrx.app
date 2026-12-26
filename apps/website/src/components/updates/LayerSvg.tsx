import type { Layer } from '@skillrx/contracts';
import { useId, type SVGProps } from 'react';
import { ShapeSvg } from './ShapeSvg';

interface Props extends SVGProps<SVGGElement> {
  layer: Layer;
  /** What its words are changed to at a step. */
  say?: string;
}

/** A layer of a drawing: `g` is what moves, and a clip stays put around it. */
export function LayerSvg({ layer, say, ...g }: Props) {
  const id = `clip${useId().replace(/\W/g, '')}`;
  const c = layer.clip;
  const inside = <g data-layer={layer.id} {...g}>{layer.shapes.map((s, i) => <ShapeSvg key={i} shape={s} say={say} />)}</g>;
  if (!c) return inside;
  return (
    <>
      <clipPath id={id}><rect x={c.x} y={c.y} width={c.w} height={c.h} rx={c.r ?? 0} /></clipPath>
      <g clipPath={`url(#${id})`}>{inside}</g>
    </>
  );
}
