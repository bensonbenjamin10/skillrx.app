import type { AppLinks } from '../config';
import styles from './SiteFooter.module.css';
import ui from './ui.module.css';
import { Wordmark } from './Wordmark';

/**
 * The footer. It links only to pages that exist: Contact, Refunds and Shipping join when their boards are approved and
 * built (claims register). Terms and Privacy are the live pages at their fixed addresses.
 */
export function SiteFooter({ links, year }: { links: AppLinks; year: number }) {
  const columns = [
    { title: 'Product', links: [['Plan my reading', '#plan'], ['Try Rx', '#try-rx'], ['Plans', '#plans']] },
    { title: 'Help', links: [['Sign in', links.signIn]] },
    { title: 'Legal', links: [['Terms', links.terms], ['Privacy', links.privacy]] },
  ] as const;
  return (
    <footer className={styles.footer}>
      <div className={`${ui.wrap} ${styles.stack}`}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Wordmark />
            <p className={styles.tagline}>A daily path through the textbook, for doctors.</p>
          </div>
          <nav aria-label="Footer" className={styles.columns}>
            {columns.map((c) => (
              <div key={c.title} className={styles.column}>
                <p className={styles.columnTitle}>{c.title}</p>
                {c.links.map(([label, href]) => (
                  <a key={label} href={href} className={styles.link}>{label}</a>
                ))}
              </div>
            ))}
          </nav>
        </div>
        <p className={styles.copy}>© {year} SkillRx</p>
      </div>
    </footer>
  );
}
