'use client';

import { useEffect, useRef, useState } from 'react';
import { DECISION } from '../../data/decision';
import kit from '../kit.module.css';
import styles from './DecisionWalk.module.css';

/** The note's own decision path, one question at a time, with the answers given kept above. */
export function DecisionWalk() {
  const [trail, setTrail] = useState<number[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  // The button pressed is gone after a step: the next one takes the focus.
  useEffect(() => {
    if (moved.current) box.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [trail]);
  const go = (next: number[]) => {
    moved.current = true;
    setTrail(next);
  };

  let at = DECISION[0]!;
  let outcome: string | null = null;
  const said = trail.map((k) => {
    const { text } = at;
    const b = at.branches[k]!;
    if (b.outcome) outcome = b.outcome;
    else at = DECISION.find((n) => n.id === b.to)!;
    return { text, answer: b.label };
  });
  return (
    <div ref={box} className={styles.walk} aria-live="polite">
      {said.length > 0 && <div className={styles.trail}>{said.map((s) => <p key={s.text}>{s.text} <b>{s.answer}</b></p>)}</div>}
      <p className={outcome ? styles.outcome : styles.node}>{outcome ?? at.text}</p>
      <div className={`${kit.row} ${styles.choices}`}>
        {outcome ? (
          <button type="button" className={kit.line} onClick={() => go([])}>Start again</button>
        ) : (
          <>
            {at.branches.map((b, k) => <button key={b.label} type="button" className={kit.btn} onClick={() => go([...trail, k])}>{b.label}</button>)}
            {said.length > 0 && <button type="button" className={kit.line} onClick={() => go(trail.slice(0, -1))}>Back</button>}
          </>
        )}
      </div>
    </div>
  );
}
