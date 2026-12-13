import styles from './Slot.module.css';

/**
 * A fact Benson still has to supply (amber on the approved boards): drawn as a dashed amber chip so it can never be
 * read as real copy. Before launch no page may render one (`data-slot` marks them for a check).
 */
export function Slot({ children }: { children: string }) {
  return <span className={styles.slot} data-slot="">{children}</span>;
}
