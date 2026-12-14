import { appLinks, type SiteConfig } from '../config';
import { freeMinutesOf, type PublicSource } from '../data/source';
import type { LegalDoc } from '../legal/parse';
import { LegalText } from './LegalText';
import { LegalToc } from './LegalToc';
import styles from './LegalPage.module.css';
import { PageHead } from './PageHead';
import { SiteShell } from './SiteShell';
import ui from './ui.module.css';

/**
 * A legal page in the site's layout (boards LegalWeb, LegalTablet, LegalUpright, LegalPhone): the app's text, read
 * whole (src/legal), under the site's header with "On this page" beside it. The caller sends the visitor to the app's
 * own page whenever the text could not be read whole, so this only ever shows a complete page.
 */
export async function LegalPage({ config, source, now, doc, signedIn = false }: { config: SiteConfig; source: PublicSource; now: Date; doc: LegalDoc; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const freeMinutes = freeMinutesOf(await source.plans());
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="other" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <PageHead kicker="Legal" title={doc.title} />
      <section className={styles.body}>
        <div className={`${ui.wrap} ${styles.columns}`}>
          <LegalToc sections={doc.sections.map(({ id, heading }) => ({ id, heading }))} />
          <article className={styles.text}>
            {doc.meta && <p className={styles.meta}>{doc.meta}</p>}
            <LegalText blocks={doc.lead} />
            {doc.sections.map((s) => (
              <section key={s.id} className={styles.section} aria-labelledby={s.id}>
                <h2 id={s.id} className={styles.h2}>{s.heading}</h2>
                <LegalText blocks={s.blocks} />
              </section>
            ))}
          </article>
        </div>
      </section>
    </SiteShell>
  );
}
