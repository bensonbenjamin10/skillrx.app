import type { UpdateBlock } from '@skillrx/contracts';
import { Fragment } from 'react';
import kit from '../kit.module.css';
import styles from './Chart.module.css';

/** The longest bar's share of its row: the rest holds the words on it. */
const FULL = 76;

/** Bars true to their numbers, under their groups. */
export function Chart({ chart: c }: { chart: Extract<UpdateBlock, { type: 'chart' }> }) {
  const most = Math.max(...c.bars.map((b) => b.value));
  return (
    <figure className={styles.chart}>
      <figcaption>{c.title}</figcaption>
      {c.bars.map((b, i) => (
        <Fragment key={i}>
          {b.group && b.group !== c.bars[i - 1]?.group && <p className={styles.group}>{b.group}</p>}
          <div className={styles.row}>
            <span>{b.label}</span>
            <span className={styles.bar}><i className={styles[b.tone]} style={{ width: `${(b.value / most) * FULL}%` }} />{b.shown}</span>
          </div>
        </Fragment>
      ))}
      <p className={kit.small}>{c.unit}</p>
    </figure>
  );
}
