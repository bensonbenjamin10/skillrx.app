import type { RxAnswer } from '@skillrx/contracts';
import styles from './AnswerCard.module.css';
import { AnswerParts } from './AnswerParts';
import { RxMark } from './RxMark';

/** Rx's answer as the app shows it: the question, a bold lead line, the parts, and the sections it came from. */
export function AnswerCard({ question, answer }: { question: string; answer: RxAnswer }) {
  return (
    <article className={styles.card} aria-label="Rx’s answer">
      <div className={styles.who}>
        <RxMark size={36} />
        <span className={styles.whoText}>
          <span className={styles.name}>Ask Rx</span>
          <span className={styles.scope}>Answers only from your notes</span>
        </span>
      </div>
      <p className={styles.question}>{question}</p>
      <p className={styles.lead}>{answer.lead}</p>
      <AnswerParts parts={answer.parts} />
      {answer.sources.length > 0 && (
        <p className={styles.sources}>
          From your note:
          {answer.sources.map((s) => (
            <span key={s.block} className={styles.chip}>{s.label}</span>
          ))}
        </p>
      )}
    </article>
  );
}
