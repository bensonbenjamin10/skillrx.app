import { RX_ASKS_PER_DAY } from '@skillrx/contracts';
import styles from './FreeStrip.module.css';
import ui from './ui.module.css';

/** "Free, every day": the free plan as a full-width strip under the paid cards (board Plans), at every size. */
export function FreeStrip({ freeMinutes, start }: { freeMinutes: number | null; start: string }) {
  const reading = freeMinutes ? `${freeMinutes} minutes of reading` : 'Free reading every day';
  return (
    <div className={styles.strip}>
      <div className={styles.words}>
        <h2 className={styles.title}>Free, every day</h2>
        <p className={styles.line}>{reading}, your path and recall, and Ask Rx with {RX_ASKS_PER_DAY} answers a day. No card.</p>
      </div>
      <div className={`${ui.btnRow} ${styles.action}`}>
        <a href={start} className={ui.btnOutline}>Start free</a>
      </div>
    </div>
  );
}
