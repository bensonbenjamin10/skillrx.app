import type { Turn } from '../data/demo-thread';
import { AnswerParts } from './AnswerParts';
import styles from './DemoCard.module.css';
import ui from './ui.module.css';

const Sources = ({ sources }: { sources: readonly { block: string; label: string }[] }) =>
  sources.length > 0 ? (
    <p className={styles.sources}>
      From your note:
      {sources.map((s) => (
        <span key={s.block} className={styles.chip}>{s.label}</span>
      ))}
    </p>
  ) : null;

/** One question and what came back (boards DemoWeb states 1 to 4): reading, an answer, not in the note, or can't answer. */
export function DemoTurn({ turn, canRetry, onRetry }: { turn: Turn; canRetry: boolean; onRetry: (id: number) => void }) {
  const r = turn.reply;
  return (
    <>
      <p className={styles.question} data-question>{turn.question}</p>
      {r === 'pending' ? (
        <div aria-hidden="true">
          <p className={styles.reading}>Rx is reading the note…</p>
          <div className={styles.bars}><span className={styles.bar} /><span className={styles.bar} /><span className={styles.bar} /></div>
        </div>
      ) : r.kind === 'answer' ? (
        <>
          <p className={styles.lead}>{r.answer.lead}</p>
          <AnswerParts parts={r.answer.parts} />
          <Sources sources={r.answer.sources} />
        </>
      ) : r.kind === 'notInNote' ? (
        <>
          <p className={styles.lead}>{r.notInNote.missing}</p>
          <p className={styles.say}>
            Rx answers only from the note in front of you, so it won’t guess.{r.notInNote.says ? ` ${r.notInNote.says}` : ''}
          </p>
          <Sources sources={r.notInNote.sources} />
        </>
      ) : (
        <div className={styles.notice}>
          <p className={styles.noticeTitle}>Rx can’t answer right now.</p>
          <p className={styles.noticeText}>Try again in a moment.</p>
          {/* Only the newest unanswered question can be asked again; an older one stays as a record. */}
          {canRetry && (
            <button type="button" className={`${ui.btnOutline} ${styles.retry}`} data-retry={turn.id} onClick={() => onRetry(turn.id)}>
              Try again
            </button>
          )}
        </div>
      )}
    </>
  );
}
