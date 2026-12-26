'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { NOTE_CASES } from '../../data/note-cases';
import { AnswerOptions } from '../AnswerOptions';
import kit from '../kit.module.css';
import { Runs } from '../Runs';
import { FeverChart } from './FeverChart';
import styles from './NoteDesk.module.css';

/**
 * Four real notes on a desk, one open: its passage first, then the question it asks there. The pick is explained as the
 * app explains it: why it felt right, why the answer is right, and the line to remember.
 */
export function NoteDesk() {
  const [open, setOpen] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const row = useRef<HTMLDivElement>(null);
  const c = NOTE_CASES[open]!;
  const q = c.question;
  const next = (open + 1) % NOTE_CASES.length;
  const turnTo = (i: number, scroll = false) => {
    setOpen(i);
    setPicked(null);
    tabs.current[i]?.focus({ preventScroll: !scroll });
  };
  /** From the foot of a long note, on a phone the next one opens above the screen: bring its top back. */
  const readNext = () => {
    turnTo(next);
    if (row.current!.getBoundingClientRect().top < 0) row.current!.scrollIntoView();
  };
  const onKey = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (by) turnTo((open + by + NOTE_CASES.length) % NOTE_CASES.length, true);
  };
  return (
    <div className={styles.desk}>
      <div ref={row} role="tablist" aria-label="Pick a subject" className={styles.tabs} onKeyDown={onKey}>
        {NOTE_CASES.map((x, i) => (
          <button
            key={x.note}
            ref={(el) => void (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`note-tab-${i}`}
            aria-controls="note-open"
            aria-selected={i === open}
            tabIndex={i === open ? 0 : -1}
            className={i === open ? styles.tabOpen : styles.tab}
            onClick={() => turnTo(i)}
          >
            {x.tab}
          </button>
        ))}
      </div>
      <article key={c.note} id="note-open" role="tabpanel" aria-labelledby={`note-tab-${open}`} className={styles.page}>
        <div className={styles.top}>
          <h2 className={styles.title}>{c.title}</h2>
          <span>{c.minutes} min</span>
        </div>
        <h3 className={styles.heading}>{c.heading}</h3>
        <p className={styles.read}><Runs runs={c.text} mark={styles.sweep} /></p>
        {c.chart && <FeverChart />}
        <div className={styles.question}>
          <p className={styles.stem}>{q.stem}</p>
          <AnswerOptions options={q.options} right={q.correct} picked={picked} short={q.options.every((o) => o.text.length < 14)} onPick={setPicked} />
          <div aria-live="polite">
            {picked !== null && (
              <div className={styles.why}>
                {picked !== q.correct && <p><b>Why {picked} felt right.</b> {q.feltRight[picked]}</p>}
                <p>{picked !== q.correct && <><b>Why it’s {q.correct}.</b> </>}<Runs runs={q.why} /></p>
                <p className={styles.cue}>{q.cue}</p>
                <button type="button" className={kit.btn} onClick={readNext}>Read one in {NOTE_CASES[next]!.tab}</button>
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
