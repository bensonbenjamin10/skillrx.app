import type { PublicPlansResponse } from '@skillrx/contracts';
import { FreeStrip } from './FreeStrip';
import { PaidPlanCard } from './PaidPlanCard';
import styles from './PlanChoices.module.css';
import { Slot } from './Slot';

/**
 * The plans as cards (board Plans): the paid plans first, the year leading, then Free as a strip, then the currency and
 * the tax line (a slot until Benson says whether GST is included). With the API down, one line says the prices are not
 * loading and Free still offers its start.
 */
export function PlanChoices({ plans, freeMinutes, start }: { plans: PublicPlansResponse | null; freeMinutes: number | null; start: string }) {
  const paid = plans ? [...plans.plans].sort((a, b) => (a.period === b.period ? 0 : a.period === 'year' ? -1 : 1)) : [];
  return (
    <>
      {plans ? (
        <div className={styles.grid}>
          {paid.map((p) => (
            <PaidPlanCard key={p.id} plan={p} benefits={plans.benefits} choose={plans.checkoutAvailable ? start : null} />
          ))}
        </div>
      ) : (
        <p className={styles.down}>Prices are not loading right now. Start free and see them in the app.</p>
      )}
      <FreeStrip freeMinutes={freeMinutes} start={start} />
      {plans && (
        <p className={styles.tax}>
          Prices in Indian rupees. <Slot>Tax line: GST included, or added at checkout</Slot>
        </p>
      )}
    </>
  );
}
