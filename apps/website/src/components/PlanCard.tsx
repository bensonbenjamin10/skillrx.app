import type { PlanView } from '../data/examples';
import styles from './PlanCard.module.css';
import { PlanResult } from './PlanResult';
import { PlanTail } from './PlanTail';

/**
 * The stored plan, titled "Example plan" with no fields to change (content review, round 3, finding 1): the hero's
 * fallback while the public plan preview cannot be read. The live card is PlanPlanner.
 */
export function PlanCard({ plan, start, foot }: { plan: PlanView; start: string; foot: string }) {
  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <h2 className={styles.title}>Example plan</h2>
        <p className={styles.summary}>{plan.summary}</p>
      </div>
      <PlanResult plan={plan} />
      <PlanTail plan={plan} start={start} foot={foot} />
    </div>
  );
}
