import type { UpdateBlock } from '@skillrx/contracts';
import kit from '../kit.module.css';
import styles from './Article.module.css';
import { Chart } from './Chart';
import { Check } from './Check';
import { Still } from './Still';
import { Stepper } from './Stepper';

/** One part of an update, as it stands in the text. */
export function Block({ block: b }: { block: UpdateBlock }) {
  switch (b.type) {
    case 'heading':
      return <h2>{b.text}</h2>;
    case 'para':
      return <p>{b.text}</p>;
    case 'list':
      return <ul>{b.items.map((x) => <li key={x}>{x}</li>)}</ul>;
    case 'number':
      return <div className={styles.number}><p>{b.value}{b.unit && <small> {b.unit}</small>}</p>{b.line}</div>;
    case 'chart':
      return <Chart chart={b} />;
    case 'drawing':
      return <figure className={styles.figure}><Still scene={b.scene} />{b.caption && <figcaption className={kit.small}>{b.caption}</figcaption>}</figure>;
    case 'animation':
      return <Stepper scene={b.scene} steps={b.steps} />;
    case 'film':
      return <Stepper scene={b.scene} steps={b.steps} title={b.title} caption={b.caption} />;
    case 'check':
      return <Check question={b.question} options={b.options} right={b.right} why={b.why} />;
    // The picture itself is for signed-in doctors (ADR-0008 §4).
    case 'picture':
      return <p className={styles.picture}>In the app there is a picture here: {b.caption} <span>{b.credit}</span></p>;
    case 'table':
      return (
        <div className={styles.scroll} tabIndex={0} role="region" aria-label={`${b.columns[0]} beside ${b.columns[1]}`}>
          <table>
            <thead><tr><td />{b.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>
              {b.rows.map((r) => (
                <tr key={r.label}><th scope="row">{r.label}</th>{r.cells.map((c, k) => <td key={k} className={k === b.fresh ? styles.fresh : undefined}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
