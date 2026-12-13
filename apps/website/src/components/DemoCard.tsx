'use client';

import type { RxAnswer } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { askRx } from '../data/ask-client';
import { ask, busy as isBusy, settle, startThread, type Thread } from '../data/demo-thread';
import styles from './DemoCard.module.css';
import { DemoFoot } from './DemoFoot';
import { DemoTurn } from './DemoTurn';
import { RxMark } from './RxMark';

interface Props {
  question: string;
  answer: RxAnswer;
  perVisitor: number;
  /** Answers a day in the app, and the longest question: numbers from the contracts, passed in so the page's script
   * carries none of the contracts package. */
  appPerDay: number;
  maxLength: number;
  start: string;
  privacy: string;
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Ask Rx, live, on the demo paragraph (boards DemoWeb, DemoTablet, DemoUpright, DemoPhone; approved by Benson 13 Dec
 * 2026, 22:41 IST). One conversation in time order under the stored first answer; the card keeps one height and the
 * newest question scrolls to the top of the view. Every count is the server's. Only typed questions reach Rx: the
 * stored answer's suggestions are not offered until their reviewed answers are stored on the site (ADR-0021 §7).
 */
export function DemoCard({ question, answer, perVisitor, appPerDay, maxLength, start, privacy }: Props) {
  const [thread, setThread] = useState<Thread>(() => startThread(question, answer, perVisitor));
  const [said, setSaid] = useState('');
  const [faded, setFaded] = useState(false);
  // The thread as of now, for the steps after an await (state in a closure would be the old one).
  const now = useRef(thread);
  const scroller = useRef<HTMLDivElement>(null);
  const focusOn = useRef<string | null>(null);
  const alive = useRef(new AbortController());
  const busy = isBusy(thread);

  useEffect(() => {
    const ctrl = alive.current;
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const el = scroller.current;
    const newest = el?.querySelectorAll<HTMLElement>('[data-question]');
    const last = newest?.[newest.length - 1];
    if (el && last && thread.turns.length > 1)
      el.scrollTo({ top: Math.max(0, last.offsetTop - el.offsetTop - 12), behavior: reduced() ? 'auto' : 'smooth' });
    if (focusOn.current) {
      el?.closest('article')?.querySelector<HTMLElement>(focusOn.current)?.focus();
      focusOn.current = null;
    }
  }, [thread]);

  async function run(q: string, retryId?: number) {
    if (isBusy(now.current)) return;
    const asked = ask(now.current, q, retryId);
    now.current = asked.thread;
    setThread(now.current);
    setSaid('Rx is reading the note.');
    const reply = await askRx(q, alive.current.signal);
    if (alive.current.signal.aborted) return;
    if (reply.kind === 'unavailable') focusOn.current = `[data-retry="${asked.id}"]`;
    if (reply.kind === 'limit') focusOn.current = '[data-start]';
    now.current = settle(now.current, asked.id, reply);
    setThread(now.current);
    setSaid(
      reply.kind === 'answer' ? reply.answer.lead
      : reply.kind === 'notInNote' ? reply.notInNote.missing
      : reply.kind === 'limit' ? (reply.cap === 'visitor' ? `That’s your ${perVisitor} questions here today.` : 'Rx has answered all it can here today.')
      : 'Rx can’t answer right now.',
    );
  }

  const lastId = thread.turns[thread.turns.length - 1]?.id;
  return (
    <article className={styles.card} aria-label="Ask Rx">
      <div className={styles.who}>
        <RxMark size={36} reading={busy} />
        <span className={styles.whoText}>
          <span className={styles.name}>Ask Rx</span>
          <span className={styles.scope}>Answers only from your notes</span>
        </span>
      </div>
      <div
        ref={scroller}
        className={styles.thread}
        data-faded={faded || undefined}
        onScroll={(e) => setFaded(e.currentTarget.scrollTop > 4)}
        role="region"
        tabIndex={0}
        aria-label="Conversation with Rx"
        aria-busy={busy}
      >
        {thread.turns.map((t) => (
          <DemoTurn key={t.id} turn={t} canRetry={t.id === lastId && !busy} onRetry={(id) => void run(t.question, id)} />
        ))}
      </div>
      <p className={styles.status} aria-live="polite">{said}</p>
      <DemoFoot
        left={thread.left}
        perVisitor={perVisitor}
        appPerDay={appPerDay}
        maxLength={maxLength}
        busy={busy}
        limit={thread.limit}
        start={start}
        privacy={privacy}
        onAsk={(q) => void run(q)}
      />
    </article>
  );
}
