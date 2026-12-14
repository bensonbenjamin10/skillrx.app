import { appLinks, type SiteConfig } from '../config';
import { answerable, PLANS_FAQ } from '../data/faq';
import { freeMinutesOf, type PublicSource } from '../data/source';
import { faqPage } from '../seo/structured-data';
import { Faq } from './Faq';
import { JsonLd } from './JsonLd';
import { PageHead } from './PageHead';
import { PageSection } from './PageSection';
import { PaySteps } from './PaySteps';
import { PlanChoices } from './PlanChoices';
import { SiteShell } from './SiteShell';

/**
 * The Plans page (boards PlansWeb, PlansTablet, PlansUpright, PlansPhone; approved by Benson 13 Dec 2026, 22:41 IST).
 * Every price and benefit is the server's (GET /v1/public/plans). "What happens when you pay" shows only while web
 * checkout is open; the questions show only answered ones.
 */
export async function PlansPage({ config, source, now, signedIn = false }: { config: SiteConfig; source: PublicSource; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const plans = await source.plans();
  const freeMinutes = freeMinutesOf(plans);
  const questions = answerable(PLANS_FAQ, { freeMinutes, exams: [], subjects: [] });
  const free = freeMinutes ? `Read ${freeMinutes} minutes a day for free` : 'Read every day for free';
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="plans" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <PageHead kicker="Plans" title="Start free. Pay for more time." sub={`${free}, for as long as you like. A plan takes the daily limit away.`} />
      <PageSection tone="paper" flush>
        <PlanChoices plans={plans} freeMinutes={freeMinutes} start={links.start} />
      </PageSection>
      {plans?.checkoutAvailable && (
        <PageSection tone="white" label="pay-title">
          <PaySteps />
        </PageSection>
      )}
      <Faq items={questions} title="About plans" inner white={!plans?.checkoutAvailable} />
      {questions.length > 0 && <JsonLd data={faqPage(questions)} />}
    </SiteShell>
  );
}
