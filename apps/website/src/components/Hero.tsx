import type { AppLinks } from '../config';
import type { PlanView } from '../data/examples';
import { BrandName } from './BrandName';
import styles from './Hero.module.css';
import { Icon } from './Icon';
import { PlanCard } from './PlanCard';
import ui from './ui.module.css';

/** The hero: the promise on the left, the plan it makes on the right (stacked below 1024). */
export function Hero({ plan, example, links }: { plan: PlanView; example: boolean; links: AppLinks }) {
  return (
    <section id="plan" aria-labelledby="hero-title" className={styles.hero}>
      <div className={`${ui.wrap} ${styles.grid}`}>
        <div className={styles.copy}>
          <p className={ui.kicker}>For residents and PG aspirants</p>
          <h1 id="hero-title" className={styles.title}>
            Tell us your exam. We’ll plan every night until it.
          </h1>
          <p className={styles.lede}>
            <BrandName /> lays the standard textbook of your specialty across the days you have left, one short note a
            night. Rx reads it with you and answers only from your notes.
          </p>
          <p className={styles.signoff}>
            <Icon name="check" className={styles.tick} />
            Every note reviewed and signed off by a doctor.
          </p>
        </div>
        <PlanCard plan={plan} example={example} start={links.start} />
      </div>
    </section>
  );
}
