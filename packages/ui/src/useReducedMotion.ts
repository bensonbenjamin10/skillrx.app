import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** The device's last answer: a screen opened later starts from it, so its first frame already knows. */
let known = false;

/** Whether the doctor has asked her device for less motion: a movement is then a cut, and nothing turns or rises. */
export function useReducedMotion(): boolean {
  const [still, setStill] = useState(known);
  useEffect(() => {
    let live = true;
    const say = (on: boolean) => {
      known = on;
      if (live) setStill(on);
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(say);
    const changed = AccessibilityInfo.addEventListener('reduceMotionChanged', say);
    return () => {
      live = false;
      changed.remove();
    };
  }, []);
  return still;
}
