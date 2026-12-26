import { cutAt, type FoundPart } from '../../data/find-notes';
import kit from '../kit.module.css';
import styles from './Notes.module.css';

const SHOWN = 6;

interface Props {
  part: FoundPart;
  /** What was searched for, marked in the titles. */
  q: string;
  whole: boolean;
  onWhole: () => void;
}

/** One part of a subject: its first notes, and the rest behind a button. */
export function NotesPart({ part, q, whole, onWhole }: Props) {
  const n = part.notes.length;
  return (
    <section className={styles.part}>
      <h2>{part.title}<small>{part.subject}, {n} note{n === 1 ? '' : 's'}</small></h2>
      <div>
        <ul>
          {part.notes.map((note, i) => {
            const [before, found, after] = cutAt(note.title, q);
            return (
              <li key={note.slug} hidden={!whole && i >= SHOWN}>
                <p>{before}{found && <mark>{found}</mark>}{after}</p>
                <span>{note.minutes} min</span>
              </li>
            );
          })}
        </ul>
        {!whole && n > SHOWN && <button type="button" className={`${kit.line} ${styles.all}`} onClick={onWhole}>Show all {n}</button>}
      </div>
    </section>
  );
}
