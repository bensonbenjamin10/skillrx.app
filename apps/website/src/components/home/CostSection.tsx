import { RX_ASKS_PER_DAY } from '@skillrx/contracts';
import type { FaqAnswer } from '../../data/faq';
import kit from '../kit.module.css';
import ui from '../ui.module.css';
import styles from './CostSection.module.css';

interface Props {
  start: string;
  freeMinutes: number | null;
  /** The Plans page's address once a plan can be bought; null until then. */
  plans: string | null;
  questions: readonly FaqAnswer[];
}

/** What is free, and the questions a doctor has before starting. */
export function CostSection({ start, freeMinutes, plans, questions }: Props) {
  return (
    <section id="cost" aria-labelledby="cost-title" className={`${kit.band} ${styles.section}`}>
      <div className={`${ui.wrap} ${styles.split}`}>
        <div>
          <h2 id="cost-title" className={kit.h2}>Free, every day</h2>
          <p className={styles.huge}>{freeMinutes ? `${freeMinutes} minutes` : 'Reading'}</p>
          <p className={styles.lead}>{freeMinutes ? 'Of reading, in any note.' : 'In any note.'} A longer note keeps your place for tomorrow.</p>
          <ul className={styles.list}>
            <li>Your plan, moved for you when you miss a day</li>
            <li>Daily recall of what you have read</li>
            <li>{RX_ASKS_PER_DAY} answers a day from Rx</li>
            <li>Daily updates in your specialty</li>
          </ul>
          <div className={kit.row}>
            <a href={start} className={`${kit.btn} ${kit.big}`}>Start free</a>
            {plans && <a href={plans} className={`${kit.line} ${kit.big}`}>See plans</a>}
          </div>
          <p className={`${kit.small} ${styles.foot}`}>No card. You sign in with a WhatsApp code.</p>
        </div>
        <div>
          <h2 className={styles.ask}>Before you start</h2>
          {questions.map((q, i) => (
            <details key={q.id} open={i === 0} className={styles.item}>
              <summary>{q.question}</summary>
              <p>{q.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
