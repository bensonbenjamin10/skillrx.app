import styles from './Watermark.module.css';

/**
 * The Rx circle as a 7% watermark at the bottom right of an ink panel (brand board v1). The panel places it with its
 * own class (size and offsets); the panel's content sits above it.
 */
export function Watermark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={className ? `${styles.mark} ${className}` : styles.mark}>
      Rx
    </span>
  );
}
