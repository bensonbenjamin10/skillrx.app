import { appLinks, sitePaths, type SiteConfig } from '../config';
import { freeMinutesOf, type PublicSource } from '../data/source';
import { Icon } from './Icon';
import styles from './NotFoundPage.module.css';
import { RxMark } from './RxMark';
import { SiteShell } from './SiteShell';
import ui from './ui.module.css';

const PAGES = [
  ['Plan my reading', sitePaths.plan],
  ['Try Rx on a note', sitePaths.tryRx],
  ['Plans', sitePaths.plans],
  ['Contact and support', sitePaths.contact],
] as const;

/** Page not found (boards NotFoundWeb, NotFoundTablet, NotFoundUpright, NotFoundPhone; approved 13 Dec 2026, 22:41 IST). */
export async function NotFoundPage({ config, source, now, signedIn = false }: { config: SiteConfig; source: PublicSource; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const freeMinutes = freeMinutesOf(await source.plans());
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="other" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <section className={styles.band}>
        <div className={`${ui.wrap} ${styles.inner}`}>
          <span className={styles.markPhone}><RxMark size={48} /></span>
          <span className={styles.markWide}><RxMark size={56} /></span>
          <h1 className={styles.title}>This page isn’t in the book.</h1>
          <p className={styles.line}>The link may be old, or mistyped. These will get you back on track.</p>
          <div className={`${ui.btnRow} ${styles.home}`}>
            <a href={sitePaths.home} className={ui.btnPrimary}>Go to the home page</a>
          </div>
          <nav aria-label="Pages" className={styles.pages}>
            {PAGES.map(([label, href]) => (
              <a key={href} href={href} className={styles.page}>
                {label}
                <Icon name="chevron" size={20} className={styles.chevron} />
              </a>
            ))}
          </nav>
        </div>
      </section>
    </SiteShell>
  );
}
