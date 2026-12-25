import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { useWindowFoot } from '@skillrx/ui';
import { Platform, type View } from 'react-native';

const LOOK_MS = 250;

/** Whether a part of the page has come into view, once: what draws itself waits until the doctor can see it. */
export function useSeen() {
  const box = useRef<ComponentRef<typeof View>>(null);
  const [seen, setSeen] = useState(false);
  const foot = useWindowFoot();
  useEffect(() => {
    if (seen) return;
    if (Platform.OS === 'web') {
      const el = box.current as unknown as HTMLElement | null;
      if (!el || typeof IntersectionObserver === 'undefined') return setSeen(true);
      const watch = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setSeen(true), { threshold: 0.35 });
      watch.observe(el);
      return () => watch.disconnect();
    }
    const t = setInterval(() => box.current?.measureInWindow((_x, y, _w, h) => h > 0 && y + h * 0.35 < foot && y + h > 0 && setSeen(true)), LOOK_MS);
    return () => clearInterval(t);
  }, [seen, foot]);
  return { box, seen };
}
