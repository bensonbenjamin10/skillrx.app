import type { PublicPathPreview } from '@skillrx/contracts';
import kit from '../kit.module.css';
import ui from '../ui.module.css';
import styles from './PlanSection.module.css';
import { Planner } from './Planner';

/** "How many minutes a day will it take?": the server's plan for a visitor's answers, one page for every live note. */
export function PlanSection({ preview, today, waitlist }: { preview: PublicPathPreview | null; today: string; waitlist: boolean }) {
  return (
    <section id="plan" aria-labelledby="plan-title" data-tone="ink" className={`${kit.band} ${styles.section}`}>
      <div className={ui.wrap}>
        {preview ? (
          <Planner initial={preview} today={today} waitlist={waitlist} />
        ) : (
          <div className={styles.ask}>
            <h2 id="plan-title" className={kit.h2}>How many minutes a day will it take?</h2>
            <p>The planner isn’t loading right now. Reload the page in a minute, or start free and set your exam in the app.</p>
          </div>
        )}
      </div>
    </section>
  );
}
