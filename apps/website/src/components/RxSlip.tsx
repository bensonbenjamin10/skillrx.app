import type { PlanView } from '../data/examples';
import { sigFor } from '../data/plan-view';
import { RxMark } from './RxMark';
import styles from './RxSlip.module.css';

/**
 * Tonight's note as a prescription slip (brand board v1; home restyle boards, 17 Dec 2026): "Tonight’s dose" and the
 * stage in the corner, the Rx mark and the topic, then "Sig:" with its length and what comes next.
 */
export function RxSlip({ plan }: { plan: PlanView }) {
  if (!plan.tonight) return null;
  return (
    <div className={styles.slip}>
      <p className={styles.top}>
        <span>Tonight’s dose</span>
        <span className={styles.label}>{plan.label}</span>
      </p>
      <p className={styles.row}>
        <RxMark size={34} />
        <span className={styles.what}>{plan.tonight}</span>
      </p>
      <p className={styles.sig}>
        <span className={styles.sigWord}>Sig:</span> {sigFor(plan)}
      </p>
    </div>
  );
}
