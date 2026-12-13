import { ASK_DEMO, RX_ASKS_PER_DAY, RX_QUESTION_MAX, type RxAnswer } from '@skillrx/contracts';
import type { SampleNote } from '../data/examples';
import { AnswerCard } from './AnswerCard';
import { DemoCard } from './DemoCard';
import styles from './AskDemo.module.css';
import { NoteCard } from './NoteCard';
import ui from './ui.module.css';

/** Where the live card's doors lead. Null while the demo is off (no key on the site): the stored answer, no field. */
export type DemoLinks = { start: string; privacy: string } | null;

/**
 * "Ask Rx about what you’re reading": a real paragraph and the real answer Rx gave. With the demo on (ADR-0021), the
 * visitor asks their own questions under it, a few a day; with it off the section shows the stored answer only, and
 * says nothing about questions a visitor can ask here.
 */
export function AskDemo({ note, question, answer, live }: { note: SampleNote; question: string; answer: RxAnswer; live: DemoLinks }) {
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
          {live ? (
            <DemoCard
              question={question}
              answer={answer}
              perVisitor={ASK_DEMO.perVisitor}
              appPerDay={RX_ASKS_PER_DAY}
              maxLength={RX_QUESTION_MAX}
              start={live.start}
              privacy={live.privacy}
            />
          ) : (
            <AnswerCard question={question} answer={answer} />
          )}
        </div>
        <p className={styles.foot}>In the app, {RX_ASKS_PER_DAY} answers a day, free.</p>
      </div>
    </section>
  );
}
