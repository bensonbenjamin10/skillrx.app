import type { PublicPathPreview } from '@skillrx/contracts';
import type { AppLinks } from '../config';
import { EXAMPLE_PLAN } from '../data/examples';
import { footFor } from '../data/plan-view';
import { BrandName } from './BrandName';
import styles from './Hero.module.css';
import { PenMark } from './PenMark';
import { PlanCard } from './PlanCard';
import { PlanPlanner } from './PlanPlanner';
import { RxMark } from './RxMark';
import ui from './ui.module.css';

interface Props {
  /** The default plan from the API, or null when it cannot be read: the stored example stands in. */
  preview: PublicPathPreview | null;
  /** The plan for the stage a door named (`/?stage=pg`), when there is one. */
  opening?: PublicPathPreview | null;
  freeMinutes: number | null;
  links: AppLinks;
  /** "Tell me when it opens" is switched on (SKILLRX_WAITLIST). */
  waitlist?: boolean;
}

/**
 * The hero (home restyle boards, approved by Benson 17 Dec 2026): the promise on the paper's margin, with the pen's one
 * loop round "every night", and the plan it makes beside it from 1024 (stacked, full width, below).
 */
export function Hero({ preview, opening, freeMinutes, links, waitlist = false }: Props) {
  return (
    <section id="plan" aria-labelledby="hero-title" className={styles.hero}>
      <div className={`${ui.wrap} ${styles.grid}`}>
        <div className={styles.copy}>
          <p className={ui.kicker}>For residents and PG aspirants</p>
          <h1 id="hero-title" className={styles.title}>
            Tell us your exam. <span className={styles.line}>We’ll plan <PenMark>every night</PenMark> <span className={styles.keep}>until it.</span></span>
          </h1>
          <p className={styles.lede}>
            <BrandName /> lays the standard textbook of your specialty across the days you have left, one short note a
            night. Rx reads it with you and answers only from your notes.
          </p>
          <p className={styles.signoff}>
            <RxMark size={22} />
            Every note reviewed and signed off by a doctor.
          </p>
        </div>
        {preview ? (
          <PlanPlanner initial={preview} opening={opening ?? preview} start={links.start} freeMinutes={freeMinutes} waitlist={waitlist} />
        ) : (
          <PlanCard plan={EXAMPLE_PLAN} start={links.start} foot={footFor(15, freeMinutes)} />
        )}
      </div>
    </section>
  );
}
