import type { PublicPathPreview } from '@skillrx/contracts';
import { appLinks, sitePaths, type SiteConfig } from '../config';
import { SAMPLE_ANSWER, SAMPLE_NOTE, SAMPLE_QUESTION } from '../data/examples';
import { answerable, FAQ, type FaqFacts } from '../data/faq';
import { freeMinutesOf, type PublicSource } from '../data/source';
import { faqPage } from '../seo/structured-data';
import { AskDemo } from './AskDemo';
import { ClosingCta } from './ClosingCta';
import { Faq } from './Faq';
import { Hero } from './Hero';
import { JsonLd } from './JsonLd';
import { PlansSection } from './PlansSection';
import { SiteShell } from './SiteShell';
import { WhySection } from './WhySection';

/**
 * The home page (boards Main, HomeTablet, HomePortrait, HomePhone; approved by Benson 13 Dec 2026, 21:19 IST). It
 * composes only: every section is its own component, and every read goes through the PublicSource port.
 */
export async function HomePage({ config, source, now, signedIn = false }: { config: SiteConfig; source: PublicSource; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const [plans, preview] = await Promise.all([source.plans(), source.pathPreview()]);
  const freeMinutes = freeMinutesOf(plans);
  const questions = freeMinutes === null ? [] : answerable(FAQ, faqFacts(freeMinutes, preview));
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="home" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <Hero preview={preview} freeMinutes={freeMinutes} links={links} />
      <AskDemo
        note={SAMPLE_NOTE}
        question={SAMPLE_QUESTION}
        answer={SAMPLE_ANSWER}
        live={config.websiteKey && config.apiUrl ? { start: links.start, privacy: sitePaths.privacy } : null}
      />
      <WhySection />
      <PlansSection plans={plans} start={links.start} />
      <Faq items={questions} />
      {questions.length > 0 && <JsonLd data={faqPage(questions)} />}
      <ClosingCta start={links.start} freeMinutes={freeMinutes} />
    </SiteShell>
  );
}

/** What the questions may say: the exams the planner offers, and the subject that has published notes. */
function faqFacts(freeMinutes: number, preview: PublicPathPreview | null): FaqFacts {
  if (!preview) return { freeMinutes, exams: [], subjects: [] };
  const subject = preview.options.specialties.find((s) => s.id === preview.chosen.specialtyId);
  return {
    freeMinutes,
    exams: preview.options.exams.map((e) => e.name),
    subjects: subject && preview.live.count > 0 ? [subject.short] : [],
  };
}
