import { RX_ASKS_PER_DAY, type RxAnswer } from '@skillrx/contracts';
import type { SampleNote } from '../data/examples';
import { AnswerCard } from './AnswerCard';
import styles from './AskDemo.module.css';
import { NoteCard } from './NoteCard';
import ui from './ui.module.css';

/**
 * "Ask Rx about what you’re reading": a real paragraph and the real answer Rx gave. Asking a next question of your
 * own needs the capped public demo route; until it exists the section shows the stored answer only, and says nothing
 * about questions a visitor can ask here.
 */
export function AskDemo({ note, question, answer }: { note: SampleNote; question: string; answer: RxAnswer }) {
  return (
    <section id="try-rx" aria-labelledby="try-rx-title" className={`${ui.section} ${styles.section}`}>
      <div className={`${ui.wrap} ${styles.stack}`}>
        <div className={styles.head}>
          <p className={ui.kicker}>See it on a real note</p>
          <h2 id="try-rx-title" className={ui.h2}>Ask Rx about what you’re reading</h2>
          <p className={ui.sub}>A real paragraph from a published note, and the answer Rx gave when a doctor asked about the rash.</p>
        </div>
        <div className={styles.pair}>
          <NoteCard note={note} />
          <AnswerCard question={question} answer={answer} />
        </div>
        <p className={styles.foot}>In the app, {RX_ASKS_PER_DAY} answers a day, free.</p>
      </div>
    </section>
  );
}
