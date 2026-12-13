import { readerTheme, type ReaderTheme, type ReaderThemeName } from '@skillrx/tokens';
import type { ButtonColors, StatePalette } from '@skillrx/ui';
import { createContext, useContext } from 'react';

/** What the doctor picked in the Aa menu; `auto` follows the device's dark mode. */
export type ThemePref = ReaderThemeName | 'auto';

export const themeFor = (pref: ThemePref, dark: boolean): ReaderTheme => readerTheme[pref === 'auto' ? (dark ? 'night' : 'paper') : pref];

/** The reading theme every block draws with. Provided once by the topic reader. */
export const ReaderThemeContext = createContext<ReaderTheme>(readerTheme.paper);
export const useReaderTheme = (): ReaderTheme => useContext(ReaderThemeContext);

/** A state card drawn in the reading theme (board "States" over Paper, White or Night). */
export const readerPalette = (t: ReaderTheme): Partial<StatePalette> => ({
  surface: t.surface,
  border: t.border,
  title: t.ink,
  body: t.muted,
  accent: t.teal,
  onAccent: t.onAccent,
  outline: t.control,
  chip: t.meter,
  quiet: t.secondary,
});

/** A button drawn in the reading theme (the shared Button family over Paper, White or Night). */
export const readerButtons = (t: ReaderTheme): Partial<ButtonColors> => ({
  accent: t.teal,
  onAccent: t.onAccent,
  text: t.tealText,
  outline: t.control,
  surface: t.surface,
  chipText: t.ink,
  selected: t.teal,
  onSelected: t.onAccent,
  disabledFill: t.control,
  disabledText: t.muted,
});

/** A quiet outlined button in the reader (Ask Rx's Stop and "Back to answer"): the neutral outline and ink words of the boards. */
export const readerQuietButtons = (t: ReaderTheme): Partial<ButtonColors> => ({ ...readerButtons(t), accent: t.control, text: t.ink });
