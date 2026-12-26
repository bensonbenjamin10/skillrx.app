import kit from '../kit.module.css';
import ui from '../ui.module.css';
import styles from './Closing.module.css';

/** The last line of a page, and the one thing to do next. */
export function Closing({ start }: { start: string }) {
  return (
    <section aria-labelledby="closing-title">
      <div className={`${ui.wrap} ${styles.line}`}>
        <h2 id="closing-title" className={kit.h2}>Your first note is ready.</h2>
        <a href={start} className={`${kit.btn} ${kit.big}`}>Start free</a>
      </div>
    </section>
  );
}
