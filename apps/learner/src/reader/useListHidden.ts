import { useCallback, useState } from 'react';
import { listHiddenNow, saveListHidden } from './prefs';

/**
 * Whether the doctor has put the section list away with the top bar's Contents button, kept on this device between
 * visits (board ReaderLayout, rule 4), and how the button changes it.
 */
export function useListHidden(): [boolean, (hidden: boolean) => void] {
  const [hidden, setHidden] = useState(listHiddenNow);
  const set = useCallback((next: boolean) => {
    setHidden(next);
    void saveListHidden(next);
  }, []);
  return [hidden, set];
}
