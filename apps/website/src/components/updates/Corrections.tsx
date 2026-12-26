import type { PublicUpdate } from '@skillrx/contracts';
import { dayInIndia, longDate } from '../../data/verdict';
import styles from './Article.module.css';

/** What an update said wrong once, and what it says now. */
export function Corrections({ corrections }: Pick<PublicUpdate, 'corrections'>) {
  if (!corrections.length) return null;
  return (
    <section className={styles.foot}>
      <h2>Corrections</h2>
      {corrections.map((c) => (
        <div key={c.at}>
          <b>{longDate(dayInIndia(c.at))}</b>
          {c.changes.map((x, i) => (
            <p key={i}>{x.where}: {x.was && <span className={styles.was}>{x.was}</span>} {x.now}</p>
          ))}
        </div>
      ))}
    </section>
  );
}
