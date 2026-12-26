import kit from '../kit.module.css';
import ui from '../ui.module.css';
import { DecisionWalk } from './DecisionWalk';
import styles from './InsideNote.module.css';
import { MarkPassage } from './MarkPassage';
import { RxSample } from './RxSample';
import { XrayReveal } from './XrayReveal';

const NETG = [
  ['N', 'Neutropenia, or shock'],
  ['E', 'Endocarditis, culture-negative'],
  ['T', 'TB, miliary, deteriorating'],
  ['G', 'GCA, eyes at risk'],
] as const;

/** Five things a note does, each the real thing to try. `live`: how many notes there are; null when not known. */
export function InsideNote({ live, notesPath }: { live: number | null; notesPath: string }) {
  return (
    <section id="inside" aria-labelledby="inside-title" className={`${kit.band} ${styles.section}`}>
      <div className={ui.wrap}>
        <div className={kit.head}>
          <h2 id="inside-title" className={kit.h2}>What a note does that a page can’t</h2>
          <p>Everything here is copied from notes that are live today.</p>
        </div>
        <div className={styles.spread}>
          <article className={`${styles.sheet} ${styles.india}`}>
            <h3 className={kit.h3}>It starts from the patients you see</h3>
            <p className={styles.lead}>Every note says where Indian practice parts from the textbook. This is from Fever of unknown origin. Tap a line, or drag across it, to mark it.</p>
            <MarkPassage />
          </article>
          <XrayReveal className={styles.xray} />
          <article className={`${styles.sheet} ${styles.walk}`}>
            <h3 className={kit.h3}>It walks you to the decision</h3>
            <p className={styles.lead}>Answer for a patient of yours with a long fever.</p>
            <DecisionWalk />
          </article>
          <article className={`${styles.sheet} ${styles.rx}`}><RxSample /></article>
          <article className={`${styles.sheet} ${styles.netg}`}>
            <h3 className={kit.h3}>It gives you something to remember</h3>
            <p className={styles.lead}>The only four reasons to treat a fever of unknown origin blind.</p>
            <dl>{NETG.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </article>
        </div>
        <p className={styles.more}>
          <a href={notesPath} className={kit.line}>{live ? `See all ${live.toLocaleString('en-IN')} notes` : 'See all the notes'}</a>
        </p>
      </div>
    </section>
  );
}
