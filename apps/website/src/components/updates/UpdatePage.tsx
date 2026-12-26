import type { PublicUpdate } from '@skillrx/contracts';
import { appLinks, sitePaths, type SiteConfig } from '../../config';
import { dayInIndia, longDate } from '../../data/verdict';
import { articleOf } from '../../seo/structured-data';
import { Closing } from '../home/Closing';
import { JsonLd } from '../JsonLd';
import kit from '../kit.module.css';
import { SiteShell } from '../SiteShell';
import ui from '../ui.module.css';
import styles from './Article.module.css';
import { Block } from './Block';
import { Corrections } from './Corrections';
import { FilmPlayer } from './FilmPlayer';
import { Still } from './Still';

/** One daily update, whole: the film, what to change, the story, and who it rests on. `update` null: it could not be read now. */
export function UpdatePage({ config, update: u, now, signedIn = false }: { config: SiteConfig; update: PublicUpdate | null; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="updates" freeMinutes={null} year={now.getFullYear()}>
      <article className={styles.article}>
        <div className={ui.wrap}>
          <a href={sitePaths.updates} className={styles.back}>All daily updates</a>
          {u ? (
            <div className={styles.head}>
              <div>
                <h1 className={styles.title}>{u.title}</h1>
                <p className={styles.lead}>{u.summary}</p>
                <p className={styles.source}>
                  From {u.source.name}, {longDate(u.source.publishedOn)}. <a href={u.source.url} target="_blank" rel="noopener">Read the original</a>
                  <br />
                  Checked by a doctor on {longDate(dayInIndia(u.checkedAt))}.{u.corrected && ' Corrected since: see the end.'}
                </p>
              </div>
              <div className={styles.top}>{u.film ? <FilmPlayer film={u.film} /> : <Still scene={u.hero} />}</div>
            </div>
          ) : (
            <div>
              <h1 className={styles.title}>This update isn’t loading</h1>
              <p className={styles.lead}>Reload the page in a minute.</p>
            </div>
          )}
        </div>
        {u && (
          <>
            <section className={styles.change}>
              <div className={ui.wrap}><h2>What to change</h2>{u.change}</div>
            </section>
            <div className={ui.wrap}>
              <div className={styles.text}>
                {u.blocks.map((b) => <Block key={b.id} block={b} />)}
                {u.notes.length > 0 && (
                  <section className={styles.foot}>
                    <h2>Notes it touches</h2>
                    {u.notes.map((n) => <p key={n.slug}><b>{n.title}</b><br />{n.line}</p>)}
                    <p className={kit.small}>Read them free once you sign in.</p>
                  </section>
                )}
                <Corrections corrections={u.corrections} />
              </div>
            </div>
            <JsonLd data={articleOf(config.siteUrl, u)} />
          </>
        )}
      </article>
      <Closing start={links.start} />
    </SiteShell>
  );
}
