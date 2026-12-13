'use client';

import { PublicPathPreview } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { choiceOf, closedSpecialty, footFor, paramsFor, previewPath, toPlanView, type PlanChoice } from '../data/plan-view';
import styles from './PlanCard.module.css';
import { PlanFields } from './PlanFields';
import { PlanResult } from './PlanResult';
import { PlanSoon } from './PlanSoon';
import { PlanTail } from './PlanTail';

interface Props {
  initial: PublicPathPreview;
  start: string;
  freeMinutes: number | null;
}

const TIMEOUT_MS = 8_000;

/**
 * "Your plan" (board Main and its sizes; "not open yet" boards SoonWeb, SoonPhone; approved by Benson 13 Dec 2026).
 * The page renders the default plan on the server; each change asks the site's /plan-preview route, which reads the
 * API's public preview. While it loads the old plan stays, dimmed, so nothing jumps; if it fails the old plan stays and
 * one line says so. On a phone the answers fold under the summary and "Change" opens them in place.
 */
export function PlanPlanner({ initial, start, freeMinutes }: Props) {
  const [preview, setPreview] = useState(initial);
  const [choice, setChoice] = useState<PlanChoice>(() => choiceOf(initial));
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const inflight = useRef<AbortController | null>(null);
  useEffect(() => () => inflight.current?.abort(), []);

  const closed = closedSpecialty(initial, preview);

  async function change(next: PlanChoice) {
    setChoice(next);
    inflight.current?.abort();
    const ctrl = new AbortController();
    inflight.current = ctrl;
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    setPending(true);
    try {
      const res = await fetch(previewPath(paramsFor(next, preview.options)), { signal: ctrl.signal });
      const parsed = PublicPathPreview.safeParse(res.ok ? await res.json() : null);
      if (!parsed.success) throw new Error('bad preview');
      setPreview(parsed.data);
      setChoice(choiceOf(parsed.data));
      setFailed(false);
    } catch {
      if (inflight.current !== ctrl) return; // a newer change took over
      setFailed(true);
      setChoice(choiceOf(preview));
    } finally {
      clearTimeout(timer);
      if (inflight.current === ctrl) setPending(false);
    }
  }

  const plan = toPlanView(preview);
  return (
    <div className={styles.card}>
      <div className={styles.headTight}>
        <h2 className={styles.title}>Your plan</h2>
        <p className={styles.sub}>Change any answer and it updates.</p>
      </div>
      <div className={styles.summaryRow}>
        <span className={styles.summaryText}>{plan.summary}</span>
        <button type="button" className={styles.change} aria-expanded={open} aria-controls="plan-fields" onClick={() => setOpen((o) => !o)}>
          {open ? 'Done' : 'Change'}
        </button>
      </div>
      <div id="plan-fields" className={open ? styles.fieldsOpen : styles.fieldsFold}>
        <PlanFields options={preview.options} choice={choice} closed={closed !== null} onChange={change} />
      </div>
      {failed && <p className={styles.error} role="alert">The plan didn’t update. Change an answer to try again.</p>}
      <p className={styles.srOnly} aria-live="polite">{pending ? '' : `${plan.headline} ${plan.toExam}.`}</p>
      {closed ? (
        <PlanSoon
          name={closed.picked.name}
          short={closed.picked.short}
          open={closed.open.name}
          onOpen={() => change({ ...choice, specialtyId: closed.open.id })}
        />
      ) : (
        <>
          <PlanResult plan={plan} pending={pending} />
          <PlanTail plan={plan} start={start} foot={footFor(preview.chosen.dailyMinutes, freeMinutes)} />
        </>
      )}
    </div>
  );
}
