import { readerTheme, type ReaderTheme, type ReaderThemeName } from '@skillrx/tokens';
import type { StatePalette } from '@skillrx/ui';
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
  chip: t.meter,
  quiet: t.secondary,
});
