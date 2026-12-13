import type { AppLinks } from '../config';
import styles from './SiteHeader.module.css';
import ui from './ui.module.css';
import { Wordmark } from './Wordmark';

/**
 * The header. Phone shows the wordmark and Start free only: the phone menu's board is still being drawn, so Sign in
 * lives in the footer there until it is approved.
 */
export function SiteHeader({ links }: { links: AppLinks }) {
  return (
    <header className={styles.header}>
      <div className={`${ui.wrap} ${styles.bar}`}>
        <Wordmark breathe />
        <nav aria-label="Main" className={styles.nav}>
          <a href="#plan" className={styles.link}>Plan my reading</a>
          <a href="#try-rx" className={styles.link}>Try Rx</a>
          <a href="#plans" className={styles.link}>Plans</a>
          <a href={links.signIn} className={styles.signIn}>Sign in</a>
          <a href={links.start} className={styles.start}>Start free</a>
        </nav>
      </div>
    </header>
  );
}
