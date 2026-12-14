import type { PublicPathPreview } from '@skillrx/contracts';
import type { AppLinks } from '../config';
import { EXAMPLE_PLAN } from '../data/examples';
import { footFor } from '../data/plan-view';
import { BrandName } from './BrandName';
import styles from './Hero.module.css';
import { Icon } from './Icon';
import { PlanCard } from './PlanCard';
import { PlanPlanner } from './PlanPlanner';
import ui from './ui.module.css';

interface Props {
  /** The default plan from the API, or null when it cannot be read: the stored example stands in. */
  preview: PublicPathPreview | null;
  freeMinutes: number | null;
  links: AppLinks;
  /** "Tell me when it opens" is switched on (SKILLRX_WAITLIST). */
  waitlist?: boolean;
}

/** The hero: the promise on the left, the plan it makes on the right (stacked below 1024). */
export function Hero({ preview, freeMinutes, links, waitlist = false }: Props) {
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
        {preview ? (
          <PlanPlanner initial={preview} start={links.start} freeMinutes={freeMinutes} waitlist={waitlist} />
        ) : (
          <PlanCard plan={EXAMPLE_PLAN} start={links.start} foot={footFor(15, freeMinutes)} />
        )}
      </div>
    </section>
  );
}
