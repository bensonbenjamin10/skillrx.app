import type { ReactNode } from 'react';
import kit from './kit.module.css';
import styles from './PageHead.module.css';
import ui from './ui.module.css';

/** The head of every inner page: its one h1 and a line under it. `children`: what stands with it (the notes' search). */
export function PageHead({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <section className={styles.head}>
      <div className={ui.wrap}>
        <h1 className={`${kit.h1} ${styles.title}`}>{title}</h1>
        {sub && <p className={styles.sub}>{sub}</p>}
        {children}
      </div>
    </section>
  );
}
