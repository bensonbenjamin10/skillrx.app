import { color, radius } from '@skillrx/tokens';

/**
 * The shared states every screen ships with (board "States"): pure parts of the `Skeleton` and `StatePanel` primitives,
 * kept apart from the components so they can be tested without a renderer.
 */

/** One loading shape: a height, a width (default the whole row) and a corner radius token (default a text line's). */
export interface Bone {
  h: number;
  w?: `${number}%`;
  r?: number;
}

/** Shapes of the real blocks, never a spinner. Screens pick the preset that looks like what is coming. */
export const BONES = {
  /** A note: title, three lines, a figure, two lines (board "States", Loading · note). */
  note: [{ h: 26, w: '70%' }, { h: 14 }, { h: 14 }, { h: 14, w: '60%' }, { h: 80, r: radius.md }, { h: 14 }, { h: 14, w: '80%' }],
  /** A form step: heading, a line, two choice cards, a short line. */
  form: [{ h: 22, w: '70%', r: radius.sm }, { h: 14 }, { h: 64, r: radius.md }, { h: 64, r: radius.md }, { h: 14, w: '60%' }],
  /** Today: the greeting, the countdown, the session card and the week. */
  today: [{ h: 14, w: '50%' }, { h: 36, w: '40%', r: radius.sm }, { h: 260, r: radius.xxl }, { h: 90, r: radius.card }],
  /** The Library under its title: the Continue card and the list of notes (board "States", Library loading). */
  library: [{ h: 84, r: radius.xxl }, { h: 320, r: radius.xxl }],
  /** The Path under its title: the progress card and the rail of weeks (board "States", Path loading). */
  path: [{ h: 104, r: radius.xxl }, { h: 320, r: radius.xxl }],
  /** Daily recall: where you are, one card, the buttons under it (board "Recall"). */
  recall: [{ h: 14, w: '35%' }, { h: 240, r: radius.xxl }, { h: 56, r: radius.lg }],
  /** The actions under a screen while it decides which to show (Welcome's footer). */
  actions: [{ h: 52, r: radius.lg }, { h: 44, w: '60%', r: radius.lg }],
} as const satisfies Record<string, readonly Bone[]>;

export const boneStyle = (b: Bone, tint: string) => ({ height: b.h, width: b.w ?? ('100%' as const), borderRadius: b.r ?? radius.xs, backgroundColor: tint });

/** The colours a state card draws with: the app's by default, or the reader theme the doctor picked. */
export interface StatePalette {
  surface: string;
  border: string;
  title: string;
  body: string;
  accent: string;
  onAccent: string;
  /** The outline of a secondary action (a way round, not the fix). */
  outline: string;
  chip: string;
  quiet: string;
}

export const APP_PALETTE: StatePalette = {
  surface: color.surface,
  border: color.border,
  title: color.ink,
  body: color.muted,
  accent: color.teal,
  onAccent: color.onAccent,
  outline: color.control,
  chip: color.stateChip,
  quiet: color.textSecondary,
};

export const paletteWith = (p?: Partial<StatePalette>): StatePalette => ({ ...APP_PALETTE, ...p });

/**
 * How a state is announced. `alert`: something failed and the doctor must act (read at once). `status`: a quiet change
 * they may keep working through (offline, a payment checking), read when the reader is idle. On the web that is the
 * ARIA role and live region. On phone and tablet an alert keeps the alert role and an assertive live region, and a
 * status is spoken by `StatePanel` with `AccessibilityInfo.announceForAccessibility` (no role, so it is not read twice).
 */
export type Announce = 'alert' | 'status';

export type AnnounceProps =
  | { role: 'alert' | 'status'; 'aria-live': 'assertive' | 'polite' }
  | { accessibilityRole: 'alert'; accessibilityLiveRegion: 'assertive' }
  | Record<string, never>;

export function announceProps(a: Announce, web: boolean): AnnounceProps {
  if (web) return a === 'alert' ? { role: 'alert', 'aria-live': 'assertive' } : { role: 'status', 'aria-live': 'polite' };
  return a === 'alert' ? { accessibilityRole: 'alert', accessibilityLiveRegion: 'assertive' } : {};
}

/** What a status says when it is spoken on phone and tablet: its title, line and chip. */
export const spokenStatus = (parts: ReadonlyArray<string | undefined>): string => parts.filter(Boolean).join(' ');
