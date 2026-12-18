import { appLinks, type SiteConfig } from '../config';
import { freeMinutesOf, type PublicSource } from '../data/source';
import { SiteShell } from './SiteShell';
import { TakeOffForm } from './TakeOffForm';
import styles from './TakeOffPage.module.css';
import ui from './ui.module.css';

/**
 * Take my number off, its own page (boards Wait*, states 7 to 9; ADR-0022): linked from "You're on the list", the
 * privacy policy and the WhatsApp message. Shown only while the waitlist is switched on; the page route answers 404
 * otherwise.
 */
export async function TakeOffPage({ config, source, now, signedIn = false }: { config: SiteConfig; source: PublicSource; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const freeMinutes = freeMinutesOf(await source.plans());
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="other" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <section className={styles.band}>
        <div className={ui.wrap}>
          <div className={styles.card}>
            <div className={styles.head}>
              <h1 className={styles.title}>Take my number off</h1>
              <p className={styles.line}>It comes off every “Tell me when it opens” list. No message is sent.</p>
            </div>
            <TakeOffForm />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
