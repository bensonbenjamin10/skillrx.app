import type { SampleNote } from '../data/examples';
import styles from './NoteCard.module.css';

/** The sample note: the section as published, with the line the doctor asked about selected. */
export function NoteCard({ note }: { note: SampleNote }) {
  const [lead, tail] = note.selected.text.split(note.selected.bold) as [string, string];
  return (
    <article className={styles.note} aria-label={`Sample note: ${note.topicTitle}`}>
      <p className={styles.meta}>Sample note · {note.topicTitle}</p>
      <h3 className={styles.heading}>{note.heading}</h3>
      <p className={styles.body}>
        {note.before}
        <mark className={styles.selected}>
          {lead}
          <b>{note.selected.bold}</b>
          {tail}
        </mark>
        {note.after}
      </p>
      <aside className={styles.trap}>
        <span className={styles.trapTitle}>{note.trap.title}</span>
        <span className={styles.trapText}>{note.trap.text}</span>
      </aside>
    </article>
  );
}
