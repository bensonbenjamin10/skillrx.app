import { appLinks, type SiteConfig } from '../config';
import { EXAMPLE_PLAN, SAMPLE_ANSWER, SAMPLE_NOTE, SAMPLE_QUESTION } from '../data/examples';
import { FAQ } from '../data/faq';
import type { PublicSource } from '../data/source';
import { AskDemo } from './AskDemo';
import { ClosingCta } from './ClosingCta';
import { Faq } from './Faq';
import { Hero } from './Hero';
import { PlansSection } from './PlansSection';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { WhySection } from './WhySection';

/**
 * The home page (boards Main, HomeTablet, HomePortrait, HomePhone; approved by Benson 13 Dec 2026, 21:19 IST). It
 * composes only: every section is its own component, and every read goes through the PublicSource port.
 */
export async function HomePage({ config, source, now }: { config: SiteConfig; source: PublicSource; now: Date }) {
  const links = appLinks(config.appUrl);
  const plans = await source.plans();
  const freeMinutes = plans && plans.freeMinutesPerDay > 0 ? plans.freeMinutesPerDay : null;
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <SiteHeader links={links} />
      <main id="main" tabIndex={-1}>
        <Hero plan={EXAMPLE_PLAN} example links={links} />
        <AskDemo note={SAMPLE_NOTE} question={SAMPLE_QUESTION} answer={SAMPLE_ANSWER} />
        <WhySection />
        <PlansSection plans={plans} start={links.start} />
        {freeMinutes !== null && <Faq items={FAQ} freeMinutes={freeMinutes} />}
        <ClosingCta start={links.start} freeMinutes={freeMinutes} />
      </main>
      <SiteFooter links={links} year={now.getFullYear()} />
    </>
  );
}
