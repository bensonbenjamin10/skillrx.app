import styles from './ClosingCta.module.css';
import ui from './ui.module.css';

/** The last word: the hero's promise again, and the two doors. */
export function ClosingCta({ start, freeMinutes }: { start: string; freeMinutes: number | null }) {
  return (
    <section aria-labelledby="start-title" data-tone="ink" className={`${ui.section} ${styles.section}`}>
      <div className={`${ui.wrap} ${styles.stack}`}>
        <h2 id="start-title" className={`${ui.h2OnInk} ${styles.title}`}>Tell us your exam. Rx lays out the path.</h2>
        <p className={styles.sub}>
          {freeMinutes
            ? `Your first note is free, and so are the first ${freeMinutes} minutes of every day.`
            : 'Your first note is free.'}
        </p>
        <div className={`${ui.btnRow} ${styles.buttons}`}>
          <a href={start} className={ui.btnPrimary}>Start free</a>
          <a href="#plans" className={ui.btnOnInk}>See plans</a>
        </div>
      </div>
    </section>
  );
}
