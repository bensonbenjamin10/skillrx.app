'use client';

import { CHOICES_EVENT } from '../consent';
import styles from './SiteFooter.module.css';

/** "Cookie choices" in the footer's Legal column: a button styled as the other links, opening the panel. */
export function CookieChoicesButton() {
  return (
    <button type="button" className={styles.linkButton} data-cookie-choices onClick={() => window.dispatchEvent(new Event(CHOICES_EVENT))}>
      Cookie choices
    </button>
  );
}
