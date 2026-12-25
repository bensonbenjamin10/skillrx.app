import type { Shape } from '@skillrx/contracts';
import { drawing, font } from '@skillrx/tokens';
import { useId } from 'react';
import { Defs, Ellipse, LinearGradient, Path, Rect, Stop, Text } from 'react-native-svg';

/** Words this large are a film's: they take the headings' face. */
const LARGE = 25;

/** One shape of a drawing. Its colours are names (contracts' `PAINTS`); every line ends and turns round. */
export function ShapeView({ shape: s, say }: { shape: Shape; say?: string }) {
  const id = `f${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (s.kind === 'text')
    return (
      <Text x={s.x} y={s.y} fontSize={s.size} fontFamily={s.size >= LARGE ? font.heading : s.bold ? font.uiSemibold : font.ui} textAnchor={s.anchor} fill={drawing[s.fill]}>
        {say ?? s.say}
      </Text>
    );
  if (s.fill && s.fade)
    return (
      <>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={drawing[s.fill]} />
            <Stop offset="1" stopColor={drawing[s.fade]} />
          </LinearGradient>
        </Defs>
        <Outline shape={s} fill={`url(#${id})`} />
      </>
    );
  return <Outline shape={s} fill={s.fill ? drawing[s.fill] : 'none'} />;
}

function Outline({ shape: s, fill }: { shape: Exclude<Shape, { kind: 'text' }>; fill: string }) {
  const look = {
    fill,
    ...(s.stroke ? { stroke: drawing[s.stroke], strokeWidth: s.width ?? 2.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const } : null),
  };
  if (s.kind === 'path') return <Path d={s.d} {...look} />;
  if (s.kind === 'rect') return <Rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 0} {...look} />;
  return <Ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...(s.turn ? { transform: `rotate(${s.turn} ${s.cx} ${s.cy})` } : null)} {...look} />;
}
