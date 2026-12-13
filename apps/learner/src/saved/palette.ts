import { readerTheme, type ReaderTheme } from '@skillrx/tokens';
import { APP_BUTTON_COLORS, type ButtonColors } from '@skillrx/ui';

/** The colours the save sheet is drawn in: the app's by default; the reader passes its theme's (Paper, White, Night). */
export interface SavedPalette {
  surface: string;
  scrim: string;
  handle: string;
  ink: string;
  secondary: string;
  muted: string;
  /** A field's and a chip's edge. */
  control: string;
  teal: string;
  amberTint: string;
  amberLine: string;
  amberText: string;
  buttons: Partial<ButtonColors>;
  /** The quiet button of a pair ("Remove", "Not now"). */
  quietButtons: Partial<ButtonColors>;
}

/** A reading theme's colours for the sheet; `buttons`: that theme's own button colours. */
export const savedPaletteOf = (t: ReaderTheme, buttons: Partial<ButtonColors>, quietButtons: Partial<ButtonColors>): SavedPalette => ({
  surface: t.sheet,
  scrim: t.scrim,
  handle: t.control,
  ink: t.ink,
  secondary: t.secondary,
  muted: t.muted,
  control: t.control,
  teal: t.teal,
  amberTint: t.amberTint,
  amberLine: t.amberLine,
  amberText: t.amberText,
  buttons,
  quietButtons,
});

/** On the app's own pages (Library › Saved). */
export const APP_SAVED_PALETTE: SavedPalette = savedPaletteOf(readerTheme.white, APP_BUTTON_COLORS, { ...APP_BUTTON_COLORS, accent: APP_BUTTON_COLORS.outline, text: APP_BUTTON_COLORS.chipText });
