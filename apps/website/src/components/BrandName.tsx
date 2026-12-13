import styles from './BrandName.module.css';

/** "SkillRx" in running text and headings: "Rx" in teal, or mint on ink (Benson, 13 Dec 2026, wordmark B). */
export function BrandName({ onInk = false }: { onInk?: boolean }) {
  return (
    <span className={styles.name}>
      Skill<span className={onInk ? styles.rxOnInk : styles.rx}>Rx</span>
    </span>
  );
}
