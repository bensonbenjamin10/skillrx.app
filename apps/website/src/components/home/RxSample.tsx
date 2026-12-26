import { SAMPLE_ANSWER, SAMPLE_QUESTION } from '../../data/examples';
import kit from '../kit.module.css';
import { RxMark } from '../RxMark';
import styles from './RxSample.module.css';

/** A question asked over a note, and the answer Rx gave, word for word. */
export function RxSample() {
  return (
    <>
      <h3 className={`${kit.h3} ${styles.title}`}><RxMark size={34} />It answers from the note you’re reading</h3>
      <p className={styles.asked}>{SAMPLE_QUESTION}</p>
      <p className={styles.lead}>{SAMPLE_ANSWER.lead}</p>
      {SAMPLE_ANSWER.parts.map((p, i) =>
        p.type === 'compare' ? (
          <div key={i} className={styles.scroll} tabIndex={0} role="region" aria-label="Rx’s comparison">
            <table>
              <thead><tr><td />{p.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
              <tbody>
                {p.rows.map((r) => (
                  <tr key={r.label}><th scope="row">{r.label}</th>{r.cells.map((c, k) => <td key={k}>{c.text}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : p.type === 'text' ? (
          <p key={i} className={styles.text}>{p.text}</p>
        ) : null,
      )}
      <p className={kit.small}>A real answer from Rx, our AI tutor. If the answer isn’t in your notes, Rx says so. Don’t type patient details.</p>
    </>
  );
}
