import type { PublicPathPreview } from '@skillrx/contracts';
import styles from './FirstNotes.module.css';

/** A long title says its topic before the colon. */
const short = (title: string) => title.split(':')[0]!;

/** The three notes the plan opens with. */
export function FirstNotes({ tonight, next }: { tonight: PublicPathPreview['tonight']; next: PublicPathPreview['upNext'] }) {
  if (!tonight) return null;
  const rows = [{ when: 'Your first note', title: tonight.title, minutes: tonight.minutes }, ...next.slice(0, 2).map((t, i) => ({ when: i ? 'And then' : 'Then', title: t.title, minutes: null }))];
  return (
    <ol className={styles.list}>
      {rows.map((r) => (
        <li key={r.when}>
          <span className={styles.when}>{r.when}</span>
          <p className={styles.title}>{short(r.title)}</p>
          {r.minutes && <span className={styles.minutes}>{r.minutes} minutes</span>}
        </li>
      ))}
    </ol>
  );
}
