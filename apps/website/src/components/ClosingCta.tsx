import styles from './ClosingCta.module.css';
import { PenMark } from './PenMark';
import ui from './ui.module.css';
import { Watermark } from './Watermark';

/** The end card on ink (home restyle boards, 17 Dec 2026): "Take as prescribed.", the pen at night, and the two doors. */
export function ClosingCta({ start, freeMinutes }: { start: string; freeMinutes: number | null }) {
  return (
    <section aria-labelledby="start-title" data-tone="ink" className={`${ui.section} ${styles.section}`}>
      <Watermark className={styles.watermark} />
      <div className={`${ui.wrap} ${styles.stack}`}>
        <h2 id="start-title" className={styles.title}>
          Take as <PenMark night>prescribed.</PenMark>
        </h2>
        <p className={styles.sub}>
          {freeMinutes
            ? `Your first note is free, and so are the first ${freeMinutes} minutes of every day.`
            : 'Your first note is free.'}
        </p>
        <div className={styles.buttons}>
          <a href={start} className={ui.btnPrimary}>Start free</a>
          <a href="#plans" className={ui.btnOnInk}>See plans</a>
        </div>
      </div>
    </section>
  );
}
