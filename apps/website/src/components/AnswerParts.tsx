import type { RxPart } from '@skillrx/contracts';
import styles from './AnswerParts.module.css';

/**
 * The parts of an answer the website can show: a comparison, a point and a line of text. A picture label or a video
 * range points into the open note in the app, so the site leaves it out.
 */
export function AnswerParts({ parts }: { parts: readonly RxPart[] }) {
  return (
    <>
      {parts.map((p, i) => {
        if (p.type === 'compare')
          return (
            <table key={i} className={styles.table}>
              <thead>
                <tr>
                  <th scope="col"><span className={styles.hidden}>Clue</span></th>
                  <th scope="col">{p.columns[0]}</th>
                  <th scope="col">{p.columns[1]}</th>
                </tr>
              </thead>
              <tbody>
                {p.rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row" className={styles.label}>{r.label}</th>
                    <td data-col={p.columns[0]}>{r.cells[0].text}</td>
                    <td data-col={p.columns[1]}>{r.cells[1].text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        if (p.type === 'point' || p.type === 'text') return <p key={i} className={styles.text}>{p.text}</p>;
        return null;
      })}
    </>
  );
}
