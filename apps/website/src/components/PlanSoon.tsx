import styles from './PlanCard.module.css';
import ui from './ui.module.css';

/**
 * A specialty with no live notes (boards SoonWeb, SoonPhone): no plan is laid out over notes that do not exist. The
 * board's "Tell me when it opens" needs a waitlist route with consent (content review H4), so the way on is the open
 * specialty.
 */
export function PlanSoon({ name, short, open, onOpen }: { name: string; short: string; open: string; onOpen: () => void }) {
  return (
    <>
      <div className={styles.soon} role="status">
        <p className={styles.soonTitle}>{name} isn’t open yet.</p>
        <p className={styles.soonLine}>A plan needs live notes to lay out, and no {short} notes are live. {open} is open now.</p>
      </div>
      <div className={ui.btnRow}>
        <button type="button" className={ui.btnPrimary} onClick={onOpen}>Plan {open} instead</button>
      </div>
    </>
  );
}
