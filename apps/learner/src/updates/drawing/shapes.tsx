import type { Shape } from '@skillrx/contracts';
import { drawing, font } from '@skillrx/tokens';
import { Ellipse, Path, Rect, Text } from 'react-native-svg';

/** One shape of a drawing. Its colours are names (contracts' `PAINTS`); every line ends and turns round. */
export function ShapeView({ shape: s, say }: { shape: Shape; say?: string }) {
  if (s.kind === 'text')
    return (
      <Text x={s.x} y={s.y} fontSize={s.size} fontFamily={s.bold ? font.uiSemibold : font.ui} textAnchor={s.anchor} fill={drawing[s.fill]}>
        {say ?? s.say}
      </Text>
    );
  const look = {
    fill: s.fill ? drawing[s.fill] : 'none',
    ...(s.stroke ? { stroke: drawing[s.stroke], strokeWidth: s.width ?? 2.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const } : null),
  };
  if (s.kind === 'path') return <Path d={s.d} {...look} />;
  if (s.kind === 'rect') return <Rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 0} {...look} />;
  return <Ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...(s.turn ? { transform: `rotate(${s.turn} ${s.cx} ${s.cy})` } : null)} {...look} />;
}
