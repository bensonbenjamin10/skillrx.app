import type { Door } from '../data/doors';
import { DoorLink } from './DoorLink';
import styles from './StandDoors.module.css';
import ui from './ui.module.css';

/**
 * "Where you stand" (home restyle boards, approved by Benson 17 Dec 2026): a door for each stage the planner offers,
 * with its exams and whether notes are live, each opening the plan card on that stage. Nothing is "coming".
 */
export function StandDoors({ doors }: { doors: readonly Door[] }) {
  if (!doors.length) return null;
  return (
    <section id="where-you-stand" aria-labelledby="stand-title" className={`${ui.section} ${styles.section}`}>
      <div className={ui.wrap}>
        <div className={styles.head}>
          <p className={ui.kicker}>Where you stand</p>
          <h2 id="stand-title" className={ui.h2}>Start from where you are.</h2>
          <p className={ui.sub}>Pick your door. Your path, your exam and your first free note follow from it.</p>
        </div>
        <ul role="list" className={styles.doors}>
          {doors.map((d, i) => (
            <li key={d.id} className={styles.door}>
              <span className={styles.n}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={styles.title}>{d.title}</h3>
              <p className={styles.line}>{d.line}</p>
              {d.live && <p className={styles.live}>{d.live}</p>}
              <DoorLink stage={d.id} className={styles.go}>
                {d.go} <span aria-hidden="true">→</span>
              </DoorLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
