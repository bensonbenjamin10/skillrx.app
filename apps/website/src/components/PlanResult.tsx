import type { PlanView } from '../data/examples';
import styles from './PlanCard.module.css';
import { Watermark } from './Watermark';

/** The ink block of the plan card: how long, by when and the two facts, over the Rx watermark (brand board v1). */
export function PlanResult({ plan, pending = false }: { plan: PlanView; pending?: boolean }) {
  return (
    <div data-tone="ink" className={pending ? `${styles.result} ${styles.pending}` : styles.result}>
      <Watermark className={styles.watermark} />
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
    </div>
  );
}
