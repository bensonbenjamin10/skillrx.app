import type { PlanView } from '../data/examples';
import styles from './PlanCard.module.css';
import { RxMark } from './RxMark';
import ui from './ui.module.css';

/**
 * The plan card. While the public preview route does not exist it shows the stored real plan, titled "Example plan"
 * and with no fields to change (content review, round 3, finding 1). The fields arrive with the route.
 */
export function PlanCard({ plan, example, start }: { plan: PlanView; example: boolean; start: string }) {
  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <h2 className={styles.title}>{example ? 'Example plan' : 'Your plan'}</h2>
        <p className={styles.summary}>{plan.summary}</p>
      </div>
      <div className={styles.result}>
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
        <div className={styles.tonight}>
          <RxMark size={32} />
          <p className={styles.tonightText}>
            <span className={styles.tonightLabel}>Tonight:</span> {plan.tonight}
          </p>
        </div>
      </div>
      <ul role="list" className={styles.next} aria-label="Up next">
        {plan.upNext.map((t) => (
          <li key={t.title} className={styles.row}>
            <span className={styles.rowTitle}>{t.title}</span>
            <span className={styles.rowDay}>{t.day}</span>
          </li>
        ))}
      </ul>
      <p className={styles.live}>{plan.live}</p>
      <div className={ui.btnRow}>
        <a href={start} className={ui.btnPrimary}>Start tonight’s topic</a>
      </div>
      <p className={styles.foot}>Free. No card. Sign in with a WhatsApp code.</p>
    </div>
  );
}
