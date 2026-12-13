import type { PlanView } from '../data/examples';
import styles from './PlanCard.module.css';
import { RxMark } from './RxMark';

/** The dark block of the plan card: how long, by when, the two facts and tonight's note (when one is live). */
export function PlanResult({ plan, pending = false }: { plan: PlanView; pending?: boolean }) {
  return (
    <div className={pending ? `${styles.result} ${styles.pending}` : styles.result}>
      <p className={styles.big}>
        <span className={styles.headline}>{plan.headline}</span>
        <span className={styles.toExam}>{plan.toExam}</span>
      </p>
      <dl className={styles.facts}>
        {plan.facts.map((f) => (
          <div key={f.label} className={styles.fact}>
            <dt className={styles.factLabel}>{f.label}</dt>
            <dd className={styles.factValue}>{f.value}</dd>
          </div>
        ))}
      </dl>
      {plan.tonight && (
        <div className={styles.tonight}>
          <RxMark size={32} />
          <p className={styles.tonightText}>
            <span className={styles.tonightLabel}>Tonight:</span> {plan.tonight}
          </p>
        </div>
      )}
    </div>
  );
}
