import { useCallback, useEffect, useState } from 'react';
import { loadThemePref, saveThemePref } from './prefs';
import type { ThemePref } from './theme';

/** The reading theme the doctor picked on this device (Aa menu), kept between visits. */
export function useThemePref(): [ThemePref, (p: ThemePref) => void] {
  const [pref, setPref] = useState<ThemePref>('auto');
  useEffect(() => {
    let live = true;
    void loadThemePref().then((p) => live && setPref(p));
    return () => {
      live = false;
    };
  }, []);
  const choose = useCallback((p: ThemePref) => {
    setPref(p);
    void saveThemePref(p);
  }, []);
  return [pref, choose];
}
