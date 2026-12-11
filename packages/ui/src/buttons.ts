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

/**
 * A chip's side padding: chips share a row equally (four daily times, four reminder times), so their words need less
 * room than a button's for "6:30 am" to fit a quarter of a phone's column on one line (round 2, A30). A chip's label is
 * always one line.
 */
export const CHIP_PADDING = 8;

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
  /** A button that cannot be pressed yet: a neutral fill and muted words, never a faded teal (which reads as loading). */
  disabledFill: string;
  disabledText: string;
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
  disabledFill: color.control,
  disabledText: color.muted,
};

/**
 * A variant's size when the screen names none: a link sits in or beside running text, so it is `md` (the label size,
 * 15) and never louder than the words around it; every other variant is a screen's action at `lg`.
 */
export const defaultSize = (v: ButtonVariant): ButtonSize => (v === 'link' ? 'md' : 'lg');

/** Main actions take the full width they are given; a link and a chip are as wide as their words. */
export const fillsWidth = (v: ButtonVariant): boolean => v === 'primary' || v === 'secondary' || v === 'onDark';

/** The label colour for a variant (and a chip's selected state). */
export function labelColor(v: ButtonVariant, c: ButtonColors, selected = false): string {
  if (v === 'primary' || v === 'onDark') return c.onAccent;
  if (v === 'chip') return selected ? c.onSelected : c.chipText;
  return c.text;
}

/**
 * How a disabled button draws, the same in every variant: filled ones (primary, onDark, secondary) take the neutral
 * fill with muted words; a chip keeps its outline, and a link its place, with muted words. `null`: no fill change.
 */
export function disabledLook(v: ButtonVariant, c: ButtonColors): { fill: string | null; label: string } {
  return { fill: fillsWidth(v) ? c.disabledFill : null, label: c.disabledText };
}
