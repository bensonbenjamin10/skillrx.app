'use client';

import type { Scene, Step } from '@skillrx/contracts';
import { drawing } from '@skillrx/tokens';
import { useState } from 'react';
import kit from '../kit.module.css';
import { LayerSvg } from './LayerSvg';
import styles from './Stepper.module.css';

/** A drawing that changes a step at a time, at the reader's own pace. A film inside an update is shown this way too. */
export function Stepper({ scene, steps, title, caption }: { scene: Scene; steps: readonly Step[]; title?: string; caption?: string }) {
  const [at, setAt] = useState(0);
  const step = steps[at]!;
  const last = at === steps.length - 1;
  return (
    <div className={styles.box}>
      {title && <h3 className={styles.name}>{title}</h3>}
      <svg viewBox={`0 0 ${scene.w} ${scene.h}`} role="img" aria-label={scene.alt} className={styles.picture}>
        <rect width="100%" height="100%" fill={drawing[scene.ground]} />
        {scene.layers.map((l) => {
          const to = step.at.find((a) => a.layer === l.id);
          return <LayerSvg key={l.id} layer={l} say={to?.say} className={styles.layer} style={{ transform: `translate(${to?.dx ?? 0}px, ${to?.dy ?? 0}px)`, opacity: to?.show ?? l.show ?? 1 }} />;
        })}
      </svg>
      <div className={styles.words} aria-live="polite">
        <p className={styles.title}>{step.title}</p>
        <p>{step.line}</p>
      </div>
      <div className={kit.row}>
        <button type="button" className={kit.line} disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button type="button" className={kit.btn} onClick={() => setAt(last ? 0 : at + 1)}>{last ? 'Start again' : 'Next step'}</button>
      </div>
      {caption && <p className={kit.small}>{caption}</p>}
    </div>
  );
}
