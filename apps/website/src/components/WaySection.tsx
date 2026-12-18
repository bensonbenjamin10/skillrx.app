import { BrandName } from './BrandName';
import { PenMark } from './PenMark';
import { Watermark } from './Watermark';
import styles from './WaySection.module.css';
import ui from './ui.module.css';

/** Six things that are built today (claims register: each is a merged LEDGER row), in the boards' order. */
const POINTS = [
  { title: 'Paced to your date', text: 'Your path re-plans when you fall behind or move your exam.' },
  { title: 'Only from your book', text: 'Notes come from the standard textbook of your specialty, and Rx stays inside them.' },
  { title: 'Questions inside the reading', text: 'Questions and their explanations sit in the note, where the point is made.' },
  { title: 'Ask Rx on any line', text: 'Select a line and ask. Rx says so when the answer is not in your notes.' },
  { title: 'Your pen in the margin', text: 'On a tablet, write in the margin with a pen. Your notes stay on the page.' },
  { title: 'Signed off by a doctor', text: 'No note reaches you before a doctor has reviewed it.' },
] as const;

/** "The SkillRx way" (home restyle boards, 17 Dec 2026; replaces "Why SkillRx"): ink, the pen's underline, the watermark. */
export function WaySection() {
  return (
    <section id="skillrx-way" aria-labelledby="way-title" data-tone="ink" className={`${ui.section} ${styles.section}`}>
      <Watermark className={styles.watermark} />
      <div className={`${ui.wrap} ${styles.stack}`}>
        <div className={styles.head}>
          <p className={ui.kickerOnInk}>
            The <BrandName onInk /> way
          </p>
          <h2 id="way-title" className={ui.h2OnInk}>
            One note a night, and Rx to <PenMark kind="under" night>read it with.</PenMark>
          </h2>
        </div>
        <ol className={styles.points}>
          {POINTS.map((p, i) => (
            <li key={p.title} className={styles.point}>
              <span className={styles.n}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={styles.title}>{p.title}</h3>
              <p className={styles.text}>{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
