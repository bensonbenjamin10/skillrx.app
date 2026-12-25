import { useEffect, useMemo, useRef, type ComponentRef } from 'react';
import { View, type ViewStyle } from 'react-native';
import { useScenePace } from './clock';
import type { MovingProps } from './Moving';
import { KNOTS, movesAt, PAGE_COUNT, PAGE_MS, STILL_AT, type Moves } from './track';

const css = (m: Moves): Keyframe => {
  const t = [
    m.x === undefined && m.y === undefined ? '' : `translate(${(m.x ?? 0).toFixed(2)}px, ${(m.y ?? 0).toFixed(2)}px)`,
    m.rotate === undefined ? '' : `rotate(${m.rotate.toFixed(4)}rad)`,
    m.scale === undefined ? '' : `scale(${m.scale.toFixed(4)})`,
    m.scaleX === undefined ? '' : `scaleX(${m.scaleX.toFixed(4)})`,
  ].join(' ').trim();
  return { ...(t ? { transform: t } : null), ...(m.opacity === undefined ? null : { opacity: m.opacity.toFixed(3) }), ...(m.z === undefined ? null : { zIndex: String(m.z) }) } as Keyframe;
};

const LENGTH = PAGE_COUNT * PAGE_MS;

/** A part of the scene on the browser's own animations: they run off the main thread, so typing never makes a page stutter. */
export function Moving({ track, style, children }: MovingProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const { pace, still, now } = useScenePace();
  const paceNow = useRef(pace);
  const playing = useRef<Animation | null>(null);
  const first = useMemo(() => css(track(still ? STILL_AT : 0)) as unknown as ViewStyle, [track, still]);
  useEffect(() => {
    const el = ref.current as unknown as HTMLElement | null;
    if (!el || still || typeof el.animate !== 'function') return;
    const frames = movesAt(track).map((m, i) => ({ ...css(m), offset: KNOTS[i]! / PAGE_COUNT }));
    const run = el.animate(frames, { duration: LENGTH, iterations: Infinity });
    run.currentTime = now();
    run.playbackRate = paceNow.current;
    playing.current = run;
    return () => {
      run.cancel();
      playing.current = null;
    };
  }, [track, still, now]);
  useEffect(() => {
    paceNow.current = pace;
    playing.current?.updatePlaybackRate(pace);
  }, [pace]);
  return (
    <View ref={ref} style={[style, first]}>
      {children}
    </View>
  );
}
