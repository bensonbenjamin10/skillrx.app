import Svg, { Path } from 'react-native-svg';

const PATHS = {
  pencil: 'M4 20h4L19 9l-4-4L4 16v4z',
  saved: 'M6 4h12v16l-6-4-6 4z',
  cards: 'M4 7h12v13H4zM8 7V4h12v13h-4',
  wrong: 'M12 4a8 8 0 1 0 .01 0M9 9l6 6M15 9l-6 6',
  plan: 'M4 7h16v11H4zM4 11h16',
  weeks: 'M5 6h14v14H5zM5 10h14M9 3.5V7M15 3.5V7',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4',
  keys: 'M3 7h18v11H3zM7 14.5h10M7 10.5h.01M12 10.5h.01M17 10.5h.01',
  bars: 'M5 20V10M12 20V4M19 20v-7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  bin: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
} as const;
export type MeIconName = keyof typeof PATHS;

/** Me's line icons. Decorative: the words beside each carry the meaning. */
export function MeIcon({ name, tint, size = 20, weight = 1.9 }: { name: MeIconName; tint: string; size?: number; weight?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path d={PATHS[name]} stroke={tint} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
