'use client';

import { useState } from 'react';
import { AnswerOptions } from '../AnswerOptions';
import styles from './Article.module.css';

const KEYS = ['A', 'B', 'C', 'D'];

/** One question on what was just read. Nothing is kept or scored. */
export function Check({ question, options, right, why }: { question: string; options: readonly string[]; right: number; why: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className={styles.check}>
      <h3>{question}</h3>
      <AnswerOptions options={options.map((text, i) => ({ key: KEYS[i]!, text }))} right={KEYS[right]!} picked={picked} onPick={setPicked} />
      <p aria-live="polite" className={picked === null ? undefined : styles.why}>{picked !== null && `${picked === KEYS[right] ? 'Right.' : 'Not quite.'} ${why}`}</p>
    </div>
  );
}
