import Svg, { Path } from 'react-native-svg';

const PATHS = {
  play: 'M8 5.5v13l11-6.5z',
  pause: 'M8 6v12M16 6v12',
  mark: 'M7 4h10v16l-5-4-5 4z',
  go: 'M9 5l7 7-7 7',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  warn: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  down: 'M6 9l6 6 6-6',
  up: 'M6 15l6-6 6 6',
} as const;

/** The few signs the updates' boards draw. Drawing only: what holds it says what it does. */
export function Icon({ name, size, tint, filled, stroke = 1.8 }: { name: keyof typeof PATHS; size: number; tint: string; filled?: boolean; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={PATHS[name]} fill={filled ? tint : 'none'} stroke={name === 'play' ? 'none' : tint} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
