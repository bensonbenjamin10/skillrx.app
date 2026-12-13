import type { PlanView } from '../data/examples';
import styles from './PlanCard.module.css';
import ui from './ui.module.css';

/**
 * Under the plan: the next three notes, the live line, the button and the foot. With nothing live there is no
 * tonight's topic to start, so Up next goes and the button says Start free (content review of the word rules, point 5).
 */
export function PlanTail({ plan, start, foot }: { plan: PlanView; start: string; foot: string }) {
  return (
    <>
      {plan.tonight && plan.upNext.length > 0 && (
        <ul role="list" className={styles.next} aria-label="Up next">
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
        <a href={start} className={ui.btnPrimary}>{plan.tonight ? 'Start tonight’s topic' : 'Start free'}</a>
      </div>
      <p className={styles.foot}>{foot}</p>
    </>
  );
}
