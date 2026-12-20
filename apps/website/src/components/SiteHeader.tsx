import { sitePaths, type AppLinks } from '../config';
import { PhoneMenu } from './PhoneMenu';
import styles from './SiteHeader.module.css';
import ui from './ui.module.css';
import { Wordmark } from './Wordmark';

export type SitePage = 'home' | 'plans' | 'app' | 'contact' | 'other';

const NAV = [
  { label: 'Plan my reading', href: sitePaths.plan, page: null },
  { label: 'Try Rx', href: sitePaths.tryRx, page: null },
  { label: 'The SkillRx way', href: sitePaths.way, page: null },
  { label: 'Plans', href: sitePaths.plans, page: 'plans' },
] as const;

const MENU = [
  { label: 'Plan my reading', href: sitePaths.plan, page: null },
  { label: 'Try Rx', href: sitePaths.tryRx, page: null },
  { label: 'The SkillRx way', href: sitePaths.way, page: null },
  { label: 'Plans', href: sitePaths.plans, page: 'plans' },
  { label: 'Get the app', href: sitePaths.app, page: 'app' },
  { label: 'Contact and support', href: sitePaths.contact, page: 'contact' },
] as const;

/**
 * The header (boards Main and the launch pages). From the nav width it shows the pages, Sign in and Start free, with
 * the page you are on marked; below it, Start free and the phone menu. On the home page the section links stay
 * same-page anchors, so they scroll without a reload. Signed in on this browser (boards SignedWeb, SignedPhone): one
 * "Open SkillRx" in place of Sign in and Start free, at every width, and the phone menu has no sign-in foot. Never a
 * redirect.
 */
export function SiteHeader({ links, page, freeMinutes, signedIn = false }: { links: AppLinks; page: SitePage; freeMinutes: number | null; signedIn?: boolean }) {
  const local = (href: string) => (page === 'home' && href.startsWith('/#') ? href.slice(1) : href);
  const foot = freeMinutes ? `${freeMinutes} minutes free every day. No card.` : 'Free every day. No card.';
  return (
    <header className={styles.header}>
      <div className={`${ui.wrap} ${styles.bar}`}>
        <Wordmark breathe={page === 'home'} />
        <nav aria-label="Main" className={styles.nav}>
          {NAV.map((n) => (
            <a
              key={n.href}
              href={local(n.href)}
              className={n.page === page ? styles.current : styles.link}
              aria-current={n.page === page ? 'page' : undefined}
            >
              {n.label}
            </a>
          ))}
          {signedIn ? (
            <a href={links.open} className={styles.start}>Open SkillRx</a>
          ) : (
            <>
              <a href={links.signIn} className={styles.signIn}>Sign in</a>
              <a href={links.start} className={styles.start}>Start free</a>
            </>
          )}
          <PhoneMenu links={MENU.map((m) => ({ label: m.label, href: local(m.href), current: m.page === page }))} signIn={signedIn ? null : links.signIn} foot={foot} />
        </nav>
      </div>
    </header>
  );
}
