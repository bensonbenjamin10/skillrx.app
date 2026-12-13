import styles from './RxMark.module.css';

/**
 * Rx's mark: a flat teal circle with white "Rx" at 0.42 of the diameter, never under 10 px (option 1, approved by
 * Benson 13 Dec 2026; spec skillrx/design/reviews/rx-mark-circle/spec.md). On the website it is still, except the
 * header's, which breathes once as the page loads (and not at all with reduced motion), and the demo's, which shows
 * the reading arc while Rx reads.
 */
export function RxMark({ size, breathe = false, reading = false }: { size: number; breathe?: boolean; reading?: boolean }) {
  const letters = Math.max(10, Math.round(size * 0.42));
  return (
    <span
      aria-hidden="true"
      className={[styles.mark, breathe && styles.breathe, reading && styles.reading].filter(Boolean).join(' ')}
      style={{ width: size, height: size, fontSize: letters }}
    >
      Rx
    </span>
  );
}
