import { NOT_GIVEN } from '@skillrx/contracts';
import { appLinks, sitePaths, type SiteConfig } from '../config';
import { doorsOf, liveFact, stageFrom } from '../data/doors';
import { SAMPLE_ANSWER, SAMPLE_NOTE, SAMPLE_QUESTION } from '../data/examples';
import { answerable, FAQ, faqFacts } from '../data/faq';
import { freeMinutesOf, REFUSED, type PublicSource } from '../data/source';
import { faqPage } from '../seo/structured-data';
import { AskDemo } from './AskDemo';
import { ClosingCta } from './ClosingCta';
import { Faq } from './Faq';
import { GlanceStrip } from './GlanceStrip';
import { Hero } from './Hero';
import { JsonLd } from './JsonLd';
import { NextSteps } from './NextSteps';
import { PlansSection } from './PlansSection';
import { SiteShell } from './SiteShell';
import { StandDoors } from './StandDoors';
import { WaySection } from './WaySection';

interface Props {
  config: SiteConfig;
  source: PublicSource;
  now: Date;
  signedIn?: boolean;
  /** `?stage=` from the address: a "Where you stand" door opened without script. Ignored unless the API offers it. */
  stage?: unknown;
}

/**
 * The home page (home restyle boards at 390, 834, 1194 and 1440; approved by Benson 17 Dec 2026, 00:25 IST; spec in
 * the project files, skillrx/notes/website-restyle-spec.md). It composes only: every section is its own component,
 * and every read goes through the PublicSource port.
 */
export async function HomePage({ config, source, now, signedIn = false, stage }: Props) {
  const links = appLinks(config.appUrl);
  const [plans, preview] = await Promise.all([source.plans(), source.pathPreview()]);
  const opening = await openingFor(source, stageFrom(stage, preview), preview);
  const freeMinutes = freeMinutesOf(plans);
  const questions = answerable(FAQ, faqFacts(freeMinutes, preview));
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="home" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <Hero preview={preview} opening={opening} freeMinutes={freeMinutes} links={links} waitlist={config.waitlist} />
      <GlanceStrip live={liveFact(preview)} />
      {preview && <StandDoors doors={doorsOf(preview)} />}
      <AskDemo
        note={SAMPLE_NOTE}
        question={SAMPLE_QUESTION}
        answer={SAMPLE_ANSWER}
        live={config.websiteKey && config.apiUrl ? { start: links.start, privacy: sitePaths.privacy } : null}
      />
      <WaySection />
      <PlansSection plans={plans} start={links.start} />
      <NextSteps freeMinutes={freeMinutes} />
      <Faq items={questions} />
      {questions.length > 0 && <JsonLd data={faqPage(questions)} />}
      <ClosingCta start={links.start} freeMinutes={freeMinutes} />
    </SiteShell>
  );
}

/** The plan for a door's stage; the default plan when there is none, or the API refuses or cannot answer. */
async function openingFor(source: PublicSource, stage: string | null, preview: Awaited<ReturnType<PublicSource['pathPreview']>>) {
  if (!stage || !preview || stage === preview.chosen.segment) return preview;
  const p = await source.pathPreviewFor({ segment: stage, specialtyId: NOT_GIVEN, residencyYear: NOT_GIVEN, examId: NOT_GIVEN, minutes: NOT_GIVEN });
  return p && p !== REFUSED ? p : preview;
}
