import type { FaqAnswer } from '../data/faq';
import styles from './Faq.module.css';
import { Icon } from './Icon';
import ui from './ui.module.css';

/**
 * The questions: native disclosure rows, so they open with a keyboard and without script. The first one is
 * open, as on the boards. "SkillRx" in a question gets the teal "Rx" like every other mention of the name.
 */
interface Props {
  /** Only the questions with an answer today (`answerable`). */
  items: readonly FaqAnswer[];
  /** The home page asks "What doctors ask us"; the Plans page "About plans". */
  title?: string;
  /** On an inner page the heading takes the page size (board Plans). */
  inner?: boolean;
  /** White instead of paper, when the band above is paper too. */
  white?: boolean;
}

export function Faq({ items, title = 'What doctors ask us', inner = false, white = false }: Props) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="faq-title" className={`${ui.section} ${white ? styles.white : styles.section}`}>
      <div className={`${ui.wrap} ${styles.split}`}>
        <div className={styles.head}>
          <p className={ui.kicker}>Questions</p>
          <h2 id="faq-title" className={inner ? ui.pageH2 : ui.h2}>{title}</h2>
        </div>
        <div className={styles.list}>
          {items.map((q, i) => (
            <details key={q.id} className={styles.item} open={i === 0}>
              <summary className={styles.question}>
                <span>{q.question.split('SkillRx').flatMap((part, j) => (j ? [<NameRx key={j} />, part] : [part]))}</span>
                <Icon name="plus" size={22} className={styles.plus} />
                <Icon name="minus" size={22} className={styles.minus} />
              </summary>
              <p className={styles.answer}>{q.answer}</p>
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
