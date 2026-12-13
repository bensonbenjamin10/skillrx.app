import type { ReactNode } from 'react';
import styles from './PageHead.module.css';
import ui from './ui.module.css';

/** The head of every inner page (boards Plans, Contact, Get the app): a kicker, the page's one h1 and a line under it. */
export function PageHead({ kicker, title, sub }: { kicker: string; title: ReactNode; sub?: ReactNode }) {
  return (
    <section className={styles.head}>
      <div className={`${ui.wrap} ${styles.inner}`}>
        <p className={ui.kicker}>{kicker}</p>
        <h1 className={styles.title}>{title}</h1>
        {sub && <p className={styles.sub}>{sub}</p>}
      </div>
    </section>
  );
}
