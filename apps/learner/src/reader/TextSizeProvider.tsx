import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { saveTextStop, textStopNow } from './prefs';
import { TextSizeContext } from './textSize';
import { TEXT_STOPS } from './textStops';

/** The doctor's text size on this device, for every word of the note under it. Drawn once the device's choice is known. */
export function TextSizeProvider({ children }: { children: ReactNode }) {
  const [stop, set] = useState(textStopNow);
  const setStop = useCallback((next: number) => {
    set(next);
    void saveTextStop(next);
  }, []);
  const value = useMemo(() => ({ stop, grow: TEXT_STOPS[stop]!, setStop }), [stop, setStop]);
  return <TextSizeContext.Provider value={value}>{children}</TextSizeContext.Provider>;
}
