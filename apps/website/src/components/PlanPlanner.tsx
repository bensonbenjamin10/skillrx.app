'use client';

import type { PublicPathPreview } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { choiceOf, closedSpecialty, footFor, paramsFor, toPlanView, unbroken, type PlanChoice } from '../data/plan-view';
import { loadPreview } from '../data/preview-client';
import styles from './PlanCard.module.css';
import { PlanFields } from './PlanFields';
import { PlanResult } from './PlanResult';
import { PlanSoon } from './PlanSoon';
import { PlanTail } from './PlanTail';

interface Props {
  initial: PublicPathPreview;
  start: string;
  freeMinutes: number | null;
  /** "Tell me when it opens" is switched on (SKILLRX_WAITLIST, ADR-0022). */
  waitlist?: boolean;
}

/**
 * "Your plan" (board Main and its sizes; "not open yet" boards SoonWeb, SoonPhone; approved by Benson 13 Dec 2026).
 * The page renders the default plan on the server; each change asks the site's /plan-preview route through the one
 * browser adapter (ADR-0020 §2). While it loads, everything under the answers dims (after a short delay) and the old
 * plan stays; if it fails, the old plan and answers come back and the line under the title says so. "Not open yet"
 * sits in the same place as the plan, over it, so the card keeps its height. On a phone the answers fold under the
 * summary and "Change" opens them in place.
 */
export function PlanPlanner({ initial, start, freeMinutes, waitlist = false }: Props) {
  const [preview, setPreview] = useState(initial);
  // The last plan that is open: it stays, hidden, under "not open yet", so the card keeps that plan's height.
  const [shown, setShown] = useState(initial);
  const [choice, setChoice] = useState<PlanChoice>(() => choiceOf(initial));
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const inflight = useRef<AbortController | null>(null);
  useEffect(() => () => inflight.current?.abort(), []);

  async function change(next: PlanChoice) {
    setChoice(next);
    inflight.current?.abort();
    const ctrl = new AbortController();
    inflight.current = ctrl;
    setPending(true);
    try {
      const fresh = await loadPreview(paramsFor(next, preview.options), ctrl.signal);
      if (inflight.current !== ctrl) return; // a newer change took over
      setPreview(fresh);
      if (!closedSpecialty(initial, fresh)) setShown(fresh);
      setChoice(choiceOf(fresh));
      setFailed(false);
    } catch {
      if (inflight.current !== ctrl) return;
      setFailed(true);
      setChoice(choiceOf(preview));
    } finally {
      if (inflight.current === ctrl) setPending(false);
    }
  }

  const closed = closedSpecialty(initial, preview);
  const plan = toPlanView(closed ? shown : preview);
  const heard = closed ? `${closed.picked.name} isn’t open yet.` : `${plan.headline} ${plan.toExam}.`;
  return (
    <div className={styles.card}>
      <div className={styles.headTight}>
        <h2 className={styles.title}>Your plan</h2>
        <p className={failed ? styles.error : styles.sub} role={failed ? 'alert' : undefined}>
          {failed ? 'That change didn’t load, so your plan is as it was.' : 'Change any answer and it updates.'}
        </p>
      </div>
      <div className={styles.summaryRow}>
        <span className={styles.summaryText}>{unbroken(preview.summary)}</span>
        <button type="button" className={styles.change} aria-expanded={open} aria-controls="plan-fields" onClick={() => setOpen((o) => !o)}>
          {open ? 'Done' : 'Change'}
        </button>
      </div>
      <div id="plan-fields" className={open ? styles.fieldsOpen : styles.fieldsFold}>
        <PlanFields options={preview.options} choice={choice} closed={closed !== null} onChange={change} />
      </div>
      <p className={styles.srOnly} aria-live="polite">{pending ? '' : heard}</p>
      <div className={pending ? `${styles.stage} ${styles.pending}` : styles.stage} aria-busy={pending}>
        <div className={styles.layer} inert={closed !== null} aria-hidden={closed !== null}>
          <PlanResult plan={plan} />
          <PlanTail plan={plan} start={start} foot={footFor((closed ? shown : preview).chosen.dailyMinutes, freeMinutes)} />
        </div>
        {closed && (
          <div className={styles.layer}>
            <PlanSoon
              key={closed.picked.id}
              waitFor={waitlist ? closed.picked.id : null}
              name={closed.picked.name}
              short={closed.picked.short}
              open={closed.open.name}
              onOpen={() => {
                // The button goes once the plan is back: focus waits on the answer it changes.
                document.getElementById('plan-specialty')?.focus();
                void change({ ...choice, specialtyId: closed.open.id });
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
