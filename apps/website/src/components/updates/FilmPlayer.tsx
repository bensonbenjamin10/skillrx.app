'use client';

import { sceneSeconds, FILM_LEAD_SECONDS, type Film } from '@skillrx/contracts';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '../../reduced-motion';
import { PauseButton } from '../PauseButton';
import { FilmStage } from './FilmStage';
import styles from './FilmPlayer.module.css';

/** A frame after the page was held up (a hidden tab, a slow phone) counts for no more than this. */
const FRAME_MAX = 0.08;

/**
 * An update's film: drawn from the same data the app plays, without sound. It plays by itself while it is on the screen
 * and goes round again; a visitor who asked for less motion sees each scene still. A bar opens its scene.
 */
export function FilmPlayer({ film }: { film: Pick<Film, 'alt' | 'scenes'> }) {
  const seconds = useMemo(() => sceneSeconds(film), [film]);
  const calm = useReducedMotion();
  const [asked, setAsked] = useState<boolean | null>(null);
  const [seen, setSeen] = useState(false);
  const [scene, setScene] = useState(0);
  /** The scene's sentence has taken its line's place. */
  const [telling, setTelling] = useState(false);
  /** Picked while paused: the scene is shown whole, since nothing will play it in. */
  const [whole, setWhole] = useState(false);
  const playing = asked ?? !calm;
  const still = (calm || whole) && !playing;
  const box = useRef<HTMLDivElement>(null);
  const time = useRef(0);
  const draw = useRef<(t: number) => void>(() => {});
  const bar = useRef<HTMLElement | null>(null);
  const now = film.scenes[scene]!;

  useEffect(() => {
    const eye = new IntersectionObserver((e) => setSeen(e[0]!.isIntersecting), { threshold: 0.2 });
    eye.observe(box.current!);
    return () => eye.disconnect();
  }, []);

  const go = (to: number) => {
    time.current = 0;
    setTelling(false);
    setScene(to);
  };

  useEffect(() => {
    const show = () => {
      draw.current(time.current);
      if (bar.current) bar.current.style.transform = `scaleX(${still ? 1 : Math.min(1, time.current / seconds[scene]!)})`;
    };
    show();
    if (!playing || !seen) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function run(at) {
      time.current += Math.min(FRAME_MAX, Math.max(0, (at - last) / 1000));
      last = at;
      if (time.current >= seconds[scene]!) return go((scene + 1) % seconds.length);
      if (time.current > FILM_LEAD_SECONDS) setTelling(true);
      show();
      frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, seen, scene, seconds, still]);

  return (
    <div ref={box} role="group" aria-label={film.alt} className={styles.film}>
      <FilmStage key={scene} scene={now} still={still} draw={draw} />
      <div className={styles.words}>
        <p className={styles.title}>{now.title}</p>
        <p className={styles.line}>{telling || still ? now.say : now.line}</p>
      </div>
      <div className={styles.bars}>
        {film.scenes.map((s, i) => (
          <button key={i} type="button" aria-label={`Scene ${i + 1} of ${film.scenes.length}: ${s.title}`} aria-current={i === scene ? 'step' : undefined} onClick={() => {
            setWhole(!playing);
            go(i);
          }}>
            <span><i key={i === scene ? 'now' : 'other'} ref={i === scene ? bar : undefined} className={i < scene ? styles.done : i > scene ? styles.next : undefined} /></span>
          </button>
        ))}
      </div>
      <PauseButton playing={playing} what="film" onClick={() => {
        setWhole(false);
        setAsked(!playing);
      }} />
    </div>
  );
}
