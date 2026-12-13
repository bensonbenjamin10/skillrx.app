import type { ReactNode } from 'react';
import styles from './CompanyFacts.module.css';
import ui from './ui.module.css';

/** "The company" (board Contact): who runs SkillRx, one fact a row. */
export function CompanyFacts({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) {
  return (
    <div className={styles.block}>
      <p className={ui.kicker}>Who we are</p>
      <h2 id="company-title" className={ui.pageH2}>The company</h2>
      <dl className={styles.list}>
        {rows.map(([label, value]) => (
          <div key={label} className={styles.row}>
            <dt className={styles.label}>{label}</dt>
            <dd className={styles.value}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
