'use client';

import type { RxAnswer } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { askRx } from '../data/ask-client';
import { ask, askNextOf, busy as isBusy, settle, startThread, type Thread } from '../data/demo-thread';
import styles from './DemoCard.module.css';
import { DemoFoot } from './DemoFoot';
import { DemoTurn } from './DemoTurn';
import { RxMark } from './RxMark';

interface Props {
  question: string;
  answer: RxAnswer;
  perVisitor: number;
  start: string;
  privacy: string;
}

/**
 * Ask Rx, live, on the demo paragraph (boards DemoWeb, DemoTablet, DemoUpright, DemoPhone; approved by Benson 13 Dec
 * 2026, 22:41 IST). One conversation in time order under the stored first answer; the card keeps one height and the
 * newest turn scrolls into view. Every count is the server's. The browser talks only to the site's /ask-demo route.
 */
export function DemoCard({ question, answer, perVisitor, start, privacy }: Props) {
  const [thread, setThread] = useState<Thread>(() => startThread(question, answer, perVisitor));
  // The thread as of now, for the steps after an await (state in a closure would be the old one).
  const now = useRef(thread);
  const [said, setSaid] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const focusRetry = useRef<number | null>(null);
  const busy = isBusy(thread);

  useEffect(() => {
    const el = scroller.current;
    if (el && thread.turns.length > 1) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    if (focusRetry.current !== null) {
      scroller.current?.querySelector<HTMLButtonElement>(`[data-retry="${focusRetry.current}"]`)?.focus();
      focusRetry.current = null;
    }
  }, [thread]);

  async function run(q: string, retryId?: number) {
    if (isBusy(now.current)) return;
    const asked = ask(now.current, q, retryId);
    const id = asked.id;
    now.current = asked.thread;
    setThread(now.current);
    setSaid('Rx is reading the note.');
    const reply = await askRx(q);
    if (reply.kind === 'unavailable') focusRetry.current = id;
    now.current = settle(now.current, id, reply);
    setThread(now.current);
    setSaid(
      reply.kind === 'answer' ? reply.answer.lead
      : reply.kind === 'notInNote' ? reply.notInNote.missing
      : reply.kind === 'limit' ? 'No more questions here today.'
      : 'Rx can’t answer right now.',
    );
  }

  const next = askNextOf(thread);
  return (
    <article className={styles.card} aria-label="Ask Rx" aria-busy={busy}>
      <div className={styles.who}>
        <RxMark size={36} reading={busy} />
        <span className={styles.whoText}>
          <span className={styles.name}>Ask Rx</span>
          <span className={styles.scope}>Answers only from your notes</span>
        </span>
      </div>
      <div ref={scroller} className={styles.thread} tabIndex={0} aria-label="Conversation with Rx">
        {thread.turns.map((t) => (
          <DemoTurn key={t.id} turn={t} onRetry={(id) => void run(t.question, id)} />
        ))}
        {next.length > 0 && (
          <div className={styles.next}>
            Ask next
            {next.map((q) => (
              <button key={q} type="button" className={styles.nextBtn} onClick={() => void run(q)}>{q}</button>
            ))}
          </div>
        )}
      </div>
      <p className={styles.status} aria-live="polite">{said}</p>
      <DemoFoot left={thread.left} perVisitor={perVisitor} busy={busy} limit={thread.limit} start={start} privacy={privacy} onAsk={(q) => void run(q)} />
    </article>
  );
}
