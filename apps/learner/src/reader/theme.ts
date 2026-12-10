import { readerTheme, type ReaderTheme, type ReaderThemeName } from '@skillrx/tokens';
import { createContext, useContext } from 'react';

/** What the doctor picked in the Aa menu; `auto` follows the device's dark mode. */
export type ThemePref = ReaderThemeName | 'auto';

export const themeFor = (pref: ThemePref, dark: boolean): ReaderTheme => readerTheme[pref === 'auto' ? (dark ? 'night' : 'paper') : pref];

/** The reading theme every block draws with. Provided once by the topic reader. */
export const ReaderThemeContext = createContext<ReaderTheme>(readerTheme.paper);
export const useReaderTheme = (): ReaderTheme => useContext(ReaderThemeContext);
