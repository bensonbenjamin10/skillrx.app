import { appLinks, type SiteConfig } from '../config';
import { freeMinutesOf, type PublicSource } from '../data/source';
import { BrandName } from './BrandName';
import styles from './GetAppPage.module.css';
import { PageHead } from './PageHead';
import { PageSection } from './PageSection';
import { SiteShell } from './SiteShell';
import ui from './ui.module.css';

const STEPS = [
  { title: <>Open <BrandName /> in your browser</>, line: 'Chrome, Safari or Edge, on a phone, tablet or computer.' },
  { title: 'Keep a shortcut on your home screen', line: 'Chrome: menu, then Add to Home screen. Safari: Share, then Add to Home Screen.' },
  { title: 'Sign in once on each device', line: 'Your place, answers and cards are the same everywhere.' },
];

/**
 * Get the app (boards AppWeb, AppTablet, AppUpright, AppPhone; approved by Benson 13 Dec 2026, 22:41 IST). The app runs
 * in the browser today; the store apps are "being built" with no date and no store badges (content review H1, M5).
 */
export async function GetAppPage({ config, source, now, signedIn = false }: { config: SiteConfig; source: PublicSource; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const freeMinutes = freeMinutesOf(await source.plans());
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="app" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <PageHead
        kicker="Get the app"
        title={<><BrandName /> on your phone, tablet and computer.</>}
        sub="It runs in your browser today. Nothing to download."
      />
      <PageSection tone="paper" flush>
        <div className={styles.column}>
          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <li key={s.line} className={styles.step}>
                <span className={styles.number} aria-hidden="true">0{i + 1}</span>
                <div className={styles.words}>
                  <h2 className={styles.head}>{s.title}</h2>
                  <p className={styles.line}>{s.line}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className={`${ui.btnRow} ${styles.open}`}>
            <a href={links.open} className={ui.btnPrimary}>Open SkillRx</a>
          </div>
          <div className={styles.stores}>
            <p className={styles.note}>Apps for iPhone and Android are being built.</p>
            <div className={styles.chips}>
              <span className={styles.chip}>App Store</span>
              <span className={styles.chip}>Google Play</span>
            </div>
          </div>
        </div>
      </PageSection>
    </SiteShell>
  );
}
