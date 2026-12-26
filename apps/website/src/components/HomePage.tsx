import { appLinks, sitePaths, type SiteConfig } from '../config';
import { answerable, FAQ, faqFacts } from '../data/faq';
import { liveNotes } from '../data/plan-view';
import { TIMEOUT_MS } from '../data/read';
import { freeMinutesOf, GONE, type PublicSource } from '../data/source';
import { dayInIndia, dayMonth } from '../data/verdict';
import { faqPage } from '../seo/structured-data';
import { Closing } from './home/Closing';
import { CostSection } from './home/CostSection';
import { Devices } from './home/Devices';
import { Hero } from './home/Hero';
import { InsideNote } from './home/InsideNote';
import { PenSection } from './home/PenSection';
import { PlanSection } from './home/PlanSection';
import { JsonLd } from './JsonLd';
import { SiteShell } from './SiteShell';
import { Teaser, type TeaserItem } from './updates/Teaser';

/** The newest updates with a film that the home page offers to play. */
const FILMS = 3;

/**
 * The home page (drawing approved by Benson 26 Dec 2026, R1-307): a note open first, then the plan for your exam, what a
 * note does, the pen once it is on, the newest evidence, the screens and the cost. It composes only: every section is its
 * own component, and every read goes through the PublicSource port.
 */
export async function HomePage({ config, source, now, signedIn = false }: { config: SiteConfig; source: PublicSource; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const today = dayInIndia(now.toISOString());
  const [plans, preview, films] = await Promise.all([source.plans(), source.pathPreview(), inTime(newestFilms(source, today))]);
  const freeMinutes = freeMinutesOf(plans);
  const questions = answerable(FAQ, faqFacts(plans, preview));
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="home" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <Hero start={links.start} freeMinutes={freeMinutes} />
      <PlanSection preview={preview} today={today} waitlist={config.waitlist} />
      <InsideNote live={liveNotes(preview)} notesPath={sitePaths.notes} />
      {config.pen && <PenSection />}
      {films.length > 0 && <Teaser items={films} all={sitePaths.updates} />}
      <Devices />
      <CostSection start={links.start} freeMinutes={freeMinutes} plans={plans?.checkoutAvailable ? sitePaths.plans : null} questions={questions} />
      <JsonLd data={faqPage(questions)} />
      <Closing start={links.start} />
    </SiteShell>
  );
}

/** The films read a list and then each update; together they get one read's time, and the page goes on without them. */
const inTime = (films: Promise<TeaserItem[]>) => Promise.race([films, new Promise<TeaserItem[]>((done) => setTimeout(done, TIMEOUT_MS, []))]);

async function newestFilms(source: PublicSource, today: string): Promise<TeaserItem[]> {
  const listed = (await source.updates())?.updates.filter((u) => u.media === 'film').slice(0, FILMS) ?? [];
  const whole = await Promise.all(listed.map((u) => source.update(u.slug)));
  return whole.flatMap((u) => (u && u !== GONE && u.film ? [{ slug: u.slug, title: u.title, hero: u.hero, film: u.film, from: `${u.source.name}, ${dayMonth(u.source.publishedOn, today)}` }] : []));
}
