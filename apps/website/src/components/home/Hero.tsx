import kit from '../kit.module.css';
import ui from '../ui.module.css';
import styles from './Hero.module.css';
import { NoteDesk } from './NoteDesk';

/** The first screen: what SkillRx does, beside a real note lying open. */
export function Hero({ start, freeMinutes }: { start: string; freeMinutes: number | null }) {
  return (
    <section className={styles.hero}>
      <div className={`${ui.wrap} ${styles.split}`}>
        <div className={styles.say}>
          <h1 className={`${kit.h1} ${styles.title}`}>Finish the whole textbook before your exam.</h1>
          <p className={styles.lead}>
            Your textbook as short notes, a few each day, with a question at every key point.
          </p>
          <div className={`${kit.row} ${styles.acts}`}>
            <a href={start} className={`${kit.btn} ${kit.big}`}>Start free</a>
            <a href="#plan" className={`${kit.line} ${kit.big}`}>Plan my exam</a>
          </div>
          <p className={styles.foot}>
            {freeMinutes ? `${freeMinutes} minutes a day is free.` : 'Reading is free every day.'} No card.
          </p>
        </div>
        <NoteDesk />
      </div>
    </section>
  );
}
