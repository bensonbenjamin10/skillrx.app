import type { FaqItem } from '../data/faq';
import styles from './Faq.module.css';
import { Icon } from './Icon';
import ui from './ui.module.css';

/**
 * "What doctors ask us": native disclosure rows, so they open with a keyboard and without script. The first one is
 * open, as on the boards. "SkillRx" in a question gets the teal "Rx" like every other mention of the name.
 */
export function Faq({ items, freeMinutes }: { items: readonly FaqItem[]; freeMinutes: number }) {
  return (
    <section aria-labelledby="faq-title" className={`${ui.section} ${styles.section}`}>
      <div className={`${ui.wrap} ${styles.split}`}>
        <div className={styles.head}>
          <p className={ui.kicker}>Questions</p>
          <h2 id="faq-title" className={ui.h2}>What doctors ask us</h2>
        </div>
        <div className={styles.list}>
          {items.map((q, i) => (
            <details key={q.id} className={styles.item} open={i === 0}>
              <summary className={styles.question}>
                <span>{q.question.split('SkillRx').flatMap((part, j) => (j ? [<NameRx key={j} />, part] : [part]))}</span>
                <Icon name="plus" size={22} className={styles.plus} />
                <Icon name="minus" size={22} className={styles.minus} />
              </summary>
              <p className={styles.answer}>{q.answer({ freeMinutes })}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const NameRx = () => (
  <>
    Skill<span className={styles.rx}>Rx</span>
  </>
);
