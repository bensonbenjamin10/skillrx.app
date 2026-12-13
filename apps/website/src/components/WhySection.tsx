import { BrandName } from './BrandName';
import styles from './WhySection.module.css';
import ui from './ui.module.css';

const REASONS = [
  { title: 'Paced to your date', text: 'Your path re-plans when you fall behind or move your exam.' },
  { title: 'Only from your book', text: 'Notes come from the standard textbook of your specialty, and Rx stays inside them.' },
  { title: 'Signed off by a doctor', text: 'No note reaches you before a doctor has reviewed it.' },
] as const;

export function WhySection() {
  return (
    <section aria-labelledby="why-title" data-tone="ink" className={`${ui.section} ${styles.section}`}>
      <div className={`${ui.wrap} ${styles.stack}`}>
        <div className={styles.head}>
          <p className={ui.kickerOnInk}>
            Why <BrandName onInk />
          </p>
          <h2 id="why-title" className={ui.h2OnInk}>One note a night, and Rx to read it with.</h2>
        </div>
        <ul role="list" className={styles.list}>
          {REASONS.map((r) => (
            <li key={r.title} className={styles.item}>
              <h3 className={styles.title}>{r.title}</h3>
              <p className={styles.text}>{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
