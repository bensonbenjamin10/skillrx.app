import { color, radius, touchTarget, type } from '@skillrx/tokens';

/**
 * The one button family (fit-and-finish review, round 1): every tappable action in the learner app is one of these
 * variants at one of these sizes. Pure data, kept apart from the component so it can be tested without a renderer.
 *
 * - `primary`: the main action, teal. Full width: a pinned footer on phones, the card's or dialog's width elsewhere.
 * - `secondary`: an outlined alternative beside or under the primary ("See plans", "Show answer").
 * - `link`: a quiet action in teal text, no underline (underline only inside running text, such as Terms).
 * - `onDark`: the main action on an ink card (Today's session card), teal on ink.
 * - `chip`: a choice among several ("15 min", "9 pm"); `selected` fills it.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'link' | 'onDark' | 'chip';
export type ButtonSize = 'lg' | 'md';

export const BUTTON_SIZE: Record<ButtonSize, { height: number; radius: number; font: number; line: number; padding: number }> = {
  lg: { height: 52, radius: radius.lg, font: type.lead.size, line: type.lead.line, padding: 20 },
  md: { height: touchTarget, radius: radius.lg, font: type.label.size, line: type.label.line, padding: 16 },
};

/** The colours a button draws with: the app's by default, or the reader theme the doctor picked. */
export interface ButtonColors {
  accent: string;
  onAccent: string;
  /** Link and secondary label text. */
  text: string;
  /** Secondary and chip outline. */
  outline: string;
  /** Secondary and chip fill. */
  surface: string;
  /** Chip label when not selected. */
  chipText: string;
  /** A chip when selected. */
  selected: string;
  onSelected: string;
}

export const APP_BUTTON_COLORS: ButtonColors = {
  accent: color.teal,
  onAccent: color.onAccent,
  text: color.tealText,
  outline: color.control,
  surface: color.surface,
  chipText: color.ink,
  selected: color.teal,
  onSelected: color.onAccent,
};

/** Main actions take the full width they are given; a link and a chip are as wide as their words. */
export const fillsWidth = (v: ButtonVariant): boolean => v === 'primary' || v === 'secondary' || v === 'onDark';

/** The label colour for a variant (and a chip's selected state). */
export function labelColor(v: ButtonVariant, c: ButtonColors, selected = false): string {
  if (v === 'primary' || v === 'onDark') return c.onAccent;
  if (v === 'chip') return selected ? c.onSelected : c.chipText;
  return c.text;
}
