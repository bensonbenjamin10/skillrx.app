'use client';

import type { PublicPathPreview } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { choiceOf, paramsFor, readySpecialties, type PlanChoice } from '../../data/plan-view';
import { loadPreview } from '../../data/preview-client';
import { verdictOf } from '../../data/verdict';
import kit from '../kit.module.css';
import { PlanSoon } from '../PlanSoon';
import { FirstNotes } from './FirstNotes';
import { PagesField } from './PagesField';
import { PlannerFields } from './PlannerFields';
import styles from './PlanSection.module.css';

/** What a resident who also has a ward can keep to: the time the page opens on. */
const OPENS_ON = 45;

/**
 * The planner. The page renders the default plan on the server; another stage, specialty, year or exam asks the site's
 * own /plan-preview route (ADR-0020 §2). The daily time needs no request: every plan carries the finish for each. While a
 * plan loads the old one stays, dimmed after a moment; if it fails, the answers go back to it and a line says so.
 */
export function Planner({ initial, today, waitlist }: { initial: PublicPathPreview; today: string; waitlist: boolean }) {
  const [plan, setPlan] = useState(initial);
  const [choice, setChoice] = useState<PlanChoice>(() => choiceOf(initial));
  const [minutes, setMinutes] = useState(() => (initial.options.dailyMinutes.some((m) => m === OPENS_ON) ? OPENS_ON : initial.chosen.dailyMinutes) as number);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const inflight = useRef<AbortController | null>(null);
  useEffect(() => () => inflight.current?.abort(), []);

  async function change(next: PlanChoice) {
    setChoice(next);
    inflight.current?.abort();
    const ctrl = new AbortController();
    inflight.current = ctrl;
    setPending(true);
    try {
      const fresh = await loadPreview(paramsFor(next, plan.options), ctrl.signal);
      if (inflight.current !== ctrl) return; // a newer change took over
      setPlan(fresh);
      // A stage without a specialty of its own keeps the one she picked, for when she comes back to it.
      const got = choiceOf(fresh);
      setChoice({ ...got, specialtyId: got.specialtyId ?? next.specialtyId, residencyYear: got.residencyYear ?? next.residencyYear });
      setFailed(false);
    } catch {
      if (inflight.current !== ctrl) return;
      setFailed(true);
      setChoice(choiceOf(plan));
    } finally {
      if (inflight.current === ctrl) setPending(false);
    }
  }

  const specialties = plan.options.specialties;
  // A stage with no specialty reads the subject the default plan is laid on.
  const subject = specialties.find((s) => s.id === (plan.chosen.specialtyId ?? initial.chosen.specialtyId));
  const verdict = verdictOf(plan, minutes, subject?.short ?? '', today);
  const ready = readySpecialties(plan)[0];
  return (
    <div className={styles.split}>
      <div className={styles.ask}>
        <h2 id="plan-title" className={kit.h2}>How many minutes a day will it take?</h2>
        <p>Each page is one real note. Filled pages are the ones you read in time.</p>
        <PlannerFields options={plan.options} choice={choice} minutes={minutes} onChange={(c) => void change(c)} onMinutes={setMinutes} />
        {failed && <p role="alert" className={styles.failed}>That change didn’t load, so your plan is as it was.</p>}
      </div>
      <div className={pending ? styles.pending : styles.field} aria-busy={pending}>
        {verdict ? (
          <>
            <p className={styles.verdict} aria-live="polite">{verdict.text}</p>
            <PagesField total={verdict.total} read={verdict.read} />
            <div className={styles.legend}>
              <span><i className={styles.filled} />{verdict.readBy}</span>
              <span>{verdict.aside.left && <i className={styles.empty} />}{verdict.aside.text}</span>
            </div>
            <FirstNotes tonight={plan.tonight} next={plan.upNext} />
          </>
        ) : (
          subject && (
            <div className={styles.soon}>
              <PlanSoon
                key={subject.id}
                name={subject.name}
                short={subject.short}
                open={ready?.name ?? null}
                onOpen={() => ready && void change({ ...choice, specialtyId: ready.id })}
                waitFor={waitlist ? subject.id : null}
              />
            </div>
          )
        )}
      </div>
    </div>
  );
}
