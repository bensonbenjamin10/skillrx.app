import type { Shape } from '@skillrx/contracts';
import { drawing } from '@skillrx/tokens';
import { useId, type SVGProps } from 'react';

/** Words this large are a film's: they take the headings' face. */
const LARGE = 25;
const HEADING = { fontFamily: 'var(--font-head), sans-serif', fontWeight: 600 };

/** One shape of an update's drawing, its paints by name (packages/tokens `drawing`), as the app draws it. */
export function ShapeSvg({ shape: s, say }: { shape: Shape; say?: string }) {
  const id = `fade${useId().replace(/\W/g, '')}`;
  if (s.kind === 'text') {
    return (
      <text x={s.x} y={s.y} fontSize={s.size} textAnchor={s.anchor} {...(s.size >= LARGE ? HEADING : { fontWeight: s.bold ? 600 : 400 })} fill={drawing[s.fill]} data-count={s.count ? s.say : undefined}>
        {say ?? s.say}
      </text>
    );
  }
  const look: SVGProps<SVGElement> = {
    fill: s.fade && s.fill ? `url(#${id})` : s.fill ? drawing[s.fill] : 'none',
    ...(s.stroke ? { stroke: drawing[s.stroke], strokeWidth: s.width ?? 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' } : {}),
  };
  return (
    <>
      {s.fade && s.fill && (
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={drawing[s.fill]} />
          <stop offset="1" stopColor={drawing[s.fade]} />
        </linearGradient>
      )}
      {s.kind === 'rect' && <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 0} {...(look as SVGProps<SVGRectElement>)} />}
      {s.kind === 'ellipse' && <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} transform={s.turn ? `rotate(${s.turn} ${s.cx} ${s.cy})` : undefined} {...(look as SVGProps<SVGEllipseElement>)} />}
      {s.kind === 'path' && <path d={s.d} {...(look as SVGProps<SVGPathElement>)} />}
    </>
  );
}
