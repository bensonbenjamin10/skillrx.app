'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../reduced-motion';
import { PauseButton } from '../PauseButton';
import styles from './PenSection.module.css';

/** The pen at work: plays by itself, without sound, while it is on the screen; still for a visitor who asked for less motion. */
export function PenFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const calm = useReducedMotion();
  const [asked, setAsked] = useState<boolean | null>(null);
  const [seen, setSeen] = useState(false);
  const playing = asked ?? !calm;
  useEffect(() => {
    const eye = new IntersectionObserver((e) => setSeen(e[0]!.isIntersecting), { threshold: 0.3 });
    eye.observe(video.current!);
    return () => eye.disconnect();
  }, []);
  useEffect(() => {
    if (playing && seen) video.current!.play().catch((e: DOMException) => e.name === 'NotAllowedError' && setAsked(false));
    else video.current!.pause();
  }, [playing, seen]);
  return (
    <div className={styles.film}>
      <video
        ref={video}
        src="/pen.mp4"
        poster="/img/pen-poster.jpg"
        width={1280}
        height={960}
        muted
        loop
        playsInline
        preload="none"
        aria-label="A pen highlights a line in a note on a tablet, writes 38.3 for 3 in the margin, circles two words to ask Rx, and the margin note then opens on a phone."
      />
      <PauseButton playing={playing} what="video" className={styles.pause} onClick={() => setAsked(!playing)} />
    </div>
  );
}
