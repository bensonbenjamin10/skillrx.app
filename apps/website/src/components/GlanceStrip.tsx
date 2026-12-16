import styles from './GlanceStrip.module.css';

/**
 * At a glance, under the hero (home restyle boards, 17 Dec 2026). The live count is the API's, never written here:
 * while it cannot be read, or nothing is live, the strip shows the other three facts.
 */
export function GlanceStrip({ live }: { live: { value: string; label: string } | null }) {
  const facts = [
    ...(live ? [live] : []),
    { value: 'Signed off', label: 'by a doctor, every note' },
    { value: 'To your date', label: 'planned to your exam' },
    { value: '3 screens', label: 'phone, tablet and web' },
  ];
  return (
    <div className={styles.band}>
      <dl className={styles.grid}>
        {facts.map((f) => (
          <div key={f.value} className={styles.fact}>
            <dt className={styles.value}>{f.value}</dt>
            <dd className={styles.label}>{f.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
