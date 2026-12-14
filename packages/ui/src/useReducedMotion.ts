import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Whether the doctor has asked her device for less motion: a movement is then a cut, and nothing turns or rises. */
export function useReducedMotion(): boolean {
  const [still, setStill] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => live && setStill(on));
    const changed = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => {
      live = false;
      changed.remove();
    };
  }, []);
  return still;
}
