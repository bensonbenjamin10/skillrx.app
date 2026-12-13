import type { PublicPlansResponse } from '@skillrx/contracts';
import { rupees } from '../format';
import { PlanOffer } from './PlanOffer';
import styles from './PlansSection.module.css';
import ui from './ui.module.css';

/**
 * Free and the paid plan, with every price and benefit from GET /v1/public/plans. "Choose a plan" shows only while
 * web checkout is open; otherwise the card says plans open soon (content review, round 3, finding 9). If the API
 * cannot be reached the section says so in one line and still offers Start free.
 */
export function PlansSection({ plans, start }: { plans: PublicPlansResponse | null; start: string }) {
  const year = plans?.plans.find((p) => p.period === 'year');
  const month = plans?.plans.find((p) => p.period === 'month');
  return (
    <section id="plans" aria-labelledby="plans-title" className={ui.section}>
      <div className={`${ui.wrap} ${styles.split}`}>
        <div className={styles.head}>
          <p className={ui.kicker}>Plans</p>
          <h2 id="plans-title" className={ui.h2}>Start free. Pay for more time.</h2>
          <p className={styles.sub}>Web plans are paid once, for a month or a year, and do not renew by themselves.</p>
        </div>
        {plans ? (
          <div className={styles.cards}>
            <PlanOffer
              name="Free"
              price={rupees(0)}
              per="every day"
              note="No card needed"
              lines={[`${plans.freeMinutesPerDay} minutes of reading a day`, 'Your path and daily recall', 'Ask Rx, 30 answers a day']}
              action={{ label: 'Start free', href: start, primary: true }}
            />
            {year && (
              <PlanOffer
                name="SkillRx plan"
                brand
                price={rupees(year.priceInr)}
                per="a year"
                note={month ? `or ${rupees(month.priceInr)} a month` : year.note}
                lines={plans.benefits}
                action={plans.checkoutAvailable ? { label: 'Choose a plan', href: start, primary: false } : null}
              />
            )}
          </div>
        ) : (
          <p className={styles.down}>
            Prices are not loading right now. <a href={start}>Start free</a> and see them in the app.
          </p>
        )}
      </div>
    </section>
  );
}
