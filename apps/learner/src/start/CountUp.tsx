import { useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef, useState } from 'react';
import { Platform, Text, View, type StyleProp, type TextStyle } from 'react-native';

const MS = 900;

/**
 * A number that counts up to itself once, as her plan arrives; still, it is simply there. A screen reader hears the end (on the web a
 * label is only read on something with a role, so it is an image of its number).
 */
export function CountUp({ to, label, style }: { to: number; label: string; style: StyleProp<TextStyle> }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(still ? to : 0);
  const done = useRef(false);
  useEffect(() => {
    if (done.current || still) {
      setShown(to);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / MS);
      setShown(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) frame = requestAnimationFrame(tick);
      else done.current = true;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, still]);
  return (
    <View accessible accessibilityRole={Platform.OS === 'web' ? 'image' : 'text'} accessibilityLabel={label} aria-live="off">
      <Text aria-hidden style={style}>{shown}</Text>
    </View>
  );
}
