import { type ComponentRef, useEffect, useRef } from 'react';
import { View } from 'react-native';
import type { MoverProps } from './moverProps';

/** Takes what is in it along a track. On the web the browser plays it by itself, off our code (`Mover.native.tsx`: the native driver). */
export function Mover({ track, secs, scale, pivot, playing, width, height, children }: MoverProps) {
  const box = useRef<ComponentRef<typeof View>>(null);
  const run = useRef<Animation | null>(null);
  /** Milliseconds it stood at when it was last let go of: cancelling an animation forgets its time. */
  const stood = useRef(0);
  const on = useRef(playing);
  on.current = playing;
  useEffect(() => {
    const el = box.current as unknown as HTMLElement | null;
    if (!el?.animate) return;
    const a = el.animate(
      track.poses.map((p, i) => ({ offset: track.at[i], opacity: p.show, transform: `translate(${p.x * scale}px, ${p.y * scale}px) rotate(${p.turn}deg) scale(${p.sx}, ${p.sy})` })),
      { duration: secs * 1000, fill: 'both' },
    );
    // A window that changed size goes on from where it was.
    a.currentTime = stood.current;
    if (!on.current) a.pause();
    run.current = a;
    return () => {
      stood.current = Number(a.currentTime ?? 0);
      a.cancel();
    };
  }, [track, secs, scale]);
  useEffect(() => {
    const a = run.current;
    if (!a || a.playState === 'finished') return;
    if (playing) a.play();
    else a.pause();
  }, [playing]);
  return (
    <View ref={box} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width, height, opacity: track.poses[0]!.show, transformOrigin: `${pivot.x}px ${pivot.y}px` }}>
      {children}
    </View>
  );
}
