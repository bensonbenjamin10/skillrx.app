import type { PlanView } from '../data/examples';
import styles from './PlanCard.module.css';
import { RxSlip } from './RxSlip';
import ui from './ui.module.css';

/**
 * Under the plan: tonight's note as the Rx slip, the next notes on a dotted rail, the live line, the button and the
 * foot (home restyle boards, 17 Dec 2026). With nothing live there is no tonight's note to start, so the slip and the
 * rail go and the button says Start free (content review of the word rules, point 5).
 */
export function PlanTail({ plan, start, foot }: { plan: PlanView; start: string; foot: string }) {
  return (
    <>
      <RxSlip plan={plan} />
      {plan.tonight && plan.upNext.length > 0 && (
        <ul role="list" className={styles.rail} aria-label="Up next">
          {plan.upNext.map((t) => (
            <li key={t.title} className={styles.row}>
              <span className={styles.rowTitle}>{t.title}</span>
              <span className={styles.rowDay}>{t.day}</span>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.live}>{plan.live}</p>
      <div className={ui.btnRow}>
        <a href={start} className={ui.btnPrimary}>{plan.tonight ? 'Start tonight’s dose' : 'Start free'}</a>
      </div>
      <p className={styles.foot}>{foot}</p>
    </>
  );
}
