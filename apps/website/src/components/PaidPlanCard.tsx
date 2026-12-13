import type { Plan } from '@skillrx/contracts';
import { rupees } from '../format';
import { Icon } from './Icon';
import styles from './PaidPlanCard.module.css';
import ui from './ui.module.css';

interface Props {
  plan: Plan;
  benefits: readonly string[];
  /** Null: checkout is closed, and the card says so instead of offering a button that cannot work. */
  choose: string | null;
}

const PERIOD = { year: '12 months', month: '1 month' } as const;

/**
 * One paid plan on the Plans page (board Plans). The price and the lines come from GET /v1/public/plans; the line under
 * the price is the site's own and true by ADR-0005 (a web plan is paid once). The plan the server recommends gets the
 * teal ring and its period as a tag, and the primary button.
 */
export function PaidPlanCard({ plan, benefits, choose }: Props) {
  const lead = plan.recommended;
  return (
    <article className={lead ? styles.lead : styles.card} aria-labelledby={`plan-${plan.id}`}>
      <div className={styles.top}>
        <div className={styles.nameRow}>
          <h2 id={`plan-${plan.id}`} className={styles.name}>{plan.name}</h2>
          {lead && <span className={styles.tag}>{PERIOD[plan.period]}</span>}
        </div>
        <p className={styles.price}>
          <span className={styles.amount}>{rupees(plan.priceInr)}</span>
          <span className={styles.per}>for {PERIOD[plan.period]}</span>
        </p>
        <p className={styles.note}>Paid once on the web. Does not renew by itself.</p>
      </div>
      <ul role="list" className={styles.lines}>
        {benefits.map((b) => (
          <li key={b} className={styles.line}>
            <Icon name="check" className={styles.tick} />
            {b}
          </li>
        ))}
      </ul>
      <div className={ui.btnRow}>
        {choose ? (
          <a href={choose} className={lead ? ui.btnPrimary : ui.btnOutline}>Choose {plan.name}</a>
        ) : (
          <p className={styles.soon}>Plans open soon</p>
        )}
      </div>
    </article>
  );
}
