import { RX_ASKS_PER_DAY, RX_QUESTION_MAX } from '@skillrx/contracts';
import { useState, type FormEvent } from 'react';
import styles from './DemoCard.module.css';
import ui from './ui.module.css';

interface Props {
  left: number;
  perVisitor: number;
  busy: boolean;
  limit: 'visitor' | 'shared' | null;
  start: string;
  privacy: string;
  onAsk: (question: string) => void;
}

const CAP_LINE = 'To cap questions, a scrambled network address and a random cookie are kept for 2 days.';

/**
 * The card's foot (boards DemoWeb states 0 to 6): the field with the server's count, locked while Rx answers; or, once a
 * share has run out, the limit card with Start free. Under it, always, the privacy line.
 */
export function DemoFoot({ left, perVisitor, busy, limit, start, privacy, onAsk }: Props) {
  const [text, setText] = useState('');
  function submit(e: FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (busy || q.length < 2) return;
    setText('');
    onAsk(q);
  }
  return (
    <div className={styles.foot}>
      {limit ? (
        <div className={styles.limit} role="status">
          <p className={styles.limitTitle}>
            {limit === 'visitor' ? `That’s your ${perVisitor} questions here today.` : 'Rx has answered all it can here today.'}
          </p>
          <p className={styles.limitText}>
            {limit === 'visitor'
              ? `Sign in free to ask Rx ${RX_ASKS_PER_DAY} a day. Or come back tomorrow.`
              : `Sign in free to ask Rx ${RX_ASKS_PER_DAY} a day in the app.`}
          </p>
          <a className={`${ui.btnPrimary} ${styles.act}`} href={start}>Start free</a>
        </div>
      ) : (
        <form onSubmit={submit} className={busy ? `${styles.field} ${styles.fieldBusy}` : styles.field}>
          <label htmlFor="ask-rx-demo" className={styles.status}>Ask Rx about this note</label>
          <input
            id="ask-rx-demo"
            className={styles.input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={busy ? 'Rx is answering…' : 'Ask about this note…'}
            maxLength={RX_QUESTION_MAX}
            enterKeyHint="send"
            autoComplete="off"
            readOnly={busy}
            aria-describedby="ask-rx-left ask-rx-privacy"
          />
          <span id="ask-rx-left" className={styles.count}>{left} of {perVisitor} left</span>
        </form>
      )}
      <p id="ask-rx-privacy" className={styles.privacy}>
        {limit ? CAP_LINE : `Rx answers with an AI service, so don’t type patient details. Your question isn’t kept. ${CAP_LINE}`}{' '}
        <a href={privacy}>Privacy</a>
      </p>
    </div>
  );
}
