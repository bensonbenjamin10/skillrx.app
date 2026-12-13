import type { ReactNode } from 'react';
import styles from './PageSection.module.css';
import ui from './ui.module.css';

interface Props {
  /** Paper continues the page head's band; white starts a new one. */
  tone: 'paper' | 'white';
  /** No top padding: the section carries on straight under the page head. */
  flush?: boolean;
  label?: string;
  children: ReactNode;
}

/** A band of an inner page, with the boards' padding at each size (48 / 80 / 88 / 96) and the column's gutters. */
export function PageSection({ tone, flush = false, label, children }: Props) {
  return (
    <section aria-labelledby={label} className={`${styles.section} ${tone === 'paper' ? styles.paper : ''} ${flush ? styles.flush : ''}`}>
      <div className={`${ui.wrap} ${styles.stack}`}>{children}</div>
    </section>
  );
}
