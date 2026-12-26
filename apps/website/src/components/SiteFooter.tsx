import { COMPANY } from '@skillrx/contracts';
import { sitePaths, type AppLinks } from '../config';
import { CookieChoicesButton } from './CookieChoicesButton';
import type { SitePage } from './SiteHeader';
import styles from './SiteFooter.module.css';
import ui from './ui.module.css';
import { Wordmark } from './Wordmark';

/**
 * The footer. It links only to pages that exist (claims register): Refunds and Shipping join when
 * their texts are written. Terms and Privacy are the live pages at their fixed addresses. The line at the foot names
 * the legal entity from @skillrx/contracts (company.ts), the one place the company's facts live. With ad measurement on,
 * "Cookie choices" follows Privacy in Legal (Footer boards); the app's Me screen sends doctors to it by that name.
 */
export function SiteFooter(props: { links: AppLinks; year: number; page: SitePage; cookieChoices?: boolean }) {
  const { links, year, page, cookieChoices = false } = props;
  const home = page === 'home';
  const here = { [sitePaths.notes]: 'notes', [sitePaths.updates]: 'updates', [sitePaths.app]: 'app', [sitePaths.contact]: 'contact' } as Record<string, SitePage>;
  const local = (href: string) => (home && href.startsWith('/#') ? href.slice(1) : href);
  const columns = [
    { title: 'Read', links: [['All notes', sitePaths.notes], ['Daily updates', sitePaths.updates], ['Plan my exam', local(sitePaths.plan)]] },
    { title: 'Help', links: [['Contact', sitePaths.contact], ['Get the app', sitePaths.app], ['Sign in', links.signIn]] },
    { title: 'Legal', links: [['Terms', sitePaths.terms], ['Privacy', sitePaths.privacy]] },
  ] as const;
  return (
    <footer className={styles.footer} data-tone="ink">
      <div className={`${ui.wrap} ${styles.stack}`}>
        <div className={styles.top}>
          <Wordmark onInk />
          <nav aria-label="Footer" className={styles.columns}>
            {columns.map((c) => (
              <div key={c.title} className={styles.column}>
                <p className={styles.columnTitle}>{c.title}</p>
                {c.links.map(([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    className={here[href] === page ? styles.current : styles.link}
                    aria-current={here[href] === page ? 'page' : undefined}
                  >
                    {label}
                  </a>
                ))}
                {c.title === 'Legal' && cookieChoices && <CookieChoicesButton />}
              </div>
            ))}
          </nav>
        </div>
        <p className={styles.copy}>© {year} {COMPANY.legalName}. SkillRx is for learning. It does not replace clinical judgement.</p>
      </div>
    </footer>
  );
}
