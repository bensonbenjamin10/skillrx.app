import { useCallback, useEffect, useState } from 'react';
import { loadThemePref, saveThemePref, themePrefNow } from './prefs';
import type { ThemePref } from './theme';

/**
 * The reading theme the doctor picked on this device (Aa menu), kept between visits. Null until it is known (a moment on
 * phone and tablet, never on the web): the reader draws nothing until then rather than flash the wrong theme.
 */
export function useThemePref(): [ThemePref | null, (p: ThemePref) => void] {
  const [pref, setPref] = useState<ThemePref | null>(themePrefNow);
  useEffect(() => {
    if (pref !== null) return;
    let live = true;
    void loadThemePref().then((p) => live && setPref((now) => now ?? p));
    return () => {
      live = false;
    };
  }, [pref]);
  const choose = useCallback((p: ThemePref) => {
    setPref(p);
    void saveThemePref(p);
  }, []);
  return [pref, choose];
}
