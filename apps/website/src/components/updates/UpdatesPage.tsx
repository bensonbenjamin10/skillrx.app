import type { PublicUpdates } from '@skillrx/contracts';
import { appLinks, sitePaths, type SiteConfig } from '../../config';
import { dayInIndia, dayMonth } from '../../data/verdict';
import { Closing } from '../home/Closing';
import { PageHead } from '../PageHead';
import { SiteShell } from '../SiteShell';
import ui from '../ui.module.css';
import { Still } from './Still';
import styles from './UpdatesPage.module.css';

/** Every live daily update, newest first. */
export function UpdatesPage({ config, updates, now, signedIn = false }: { config: SiteConfig; updates: PublicUpdates | null; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const today = dayInIndia(now.toISOString());
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="updates" freeMinutes={null} year={now.getFullYear()}>
      <PageHead title="What changed in medicine" sub="Guidelines, trials and approvals that change practice. Each one links to the original." />
      <section aria-label="Updates" className={`${ui.wrap} ${styles.list}`}>
        {updates?.updates.map((u) => (
          <article key={u.slug} className={styles.item}>
            <Still scene={u.hero} quiet />
            <div>
              <p className={styles.from}>{u.source.name}, {dayMonth(u.source.publishedOn, today)}</p>
              <h2><a href={`${sitePaths.updates}/${u.slug}`}>{u.title}</a></h2>
              <p className={styles.summary}>{u.summary}</p>
              <p className={styles.kind}>{u.subjects.map((s) => s.name).join(', ')}. {u.minutes} min{u.media === 'film' && ', with a film'}</p>
            </div>
          </article>
        ))}
        {!updates && <p className={styles.none}>The updates aren’t loading right now. Reload the page in a minute.</p>}
        {updates?.updates.length === 0 && <p className={styles.none}>No updates yet.</p>}
      </section>
      <Closing start={links.start} />
    </SiteShell>
  );
}
