import { COMPANY, GRIEVANCE_OFFICER, SUPPORT_EMAIL } from '@skillrx/contracts';
import { appLinks, type SiteConfig } from '../config';
import { freeMinutesOf, type PublicSource } from '../data/source';
import { BrandName } from './BrandName';
import { CompanyFacts } from './CompanyFacts';
import { ContactCard } from './ContactCard';
import styles from './ContactPage.module.css';
import { PageHead } from './PageHead';
import { PageSection } from './PageSection';
import { SiteShell } from './SiteShell';
import { Slot } from './Slot';

/**
 * Contact and support (boards ContactWeb, ContactTablet, ContactUpright, ContactPhone; approved by Benson 13 Dec 2026,
 * 22:41 IST). Every fact comes from @skillrx/contracts (company.ts), as the terms and privacy pages do, so the pages
 * cannot disagree; a fact nobody has given yet is an amber slot. The grievance promise is the privacy policy's.
 */
export async function ContactPage({ config, source, now, signedIn = false }: { config: SiteConfig; source: PublicSource; now: Date; signedIn?: boolean }) {
  const links = appLinks(config.appUrl);
  const freeMinutes = freeMinutesOf(await source.plans());
  const officer = GRIEVANCE_OFFICER;
  return (
    <SiteShell links={links} signedIn={signedIn} adMeasurement={config.adMeasurement} page="contact" freeMinutes={freeMinutes} year={now.getFullYear()}>
      <PageHead kicker="Contact and support" title="Talk to us." sub="Write about your account, a payment or a note." />
      <PageSection tone="paper" flush>
        <div className={styles.grid}>
          <ContactCard
            icon="mail"
            title="Email support"
            line="Your account, a payment, or a problem with a note."
            detail={SUPPORT_EMAIL}
            action={{ label: 'Email us', href: `mailto:${SUPPORT_EMAIL}` }}
          />
          <ContactCard
            icon="chat"
            title="WhatsApp and phone"
            line={<>Quick questions about using <BrandName />. We never ask for your sign-in code or card details.</>}
            detail={<Slot>Customer care number</Slot>}
            action={null}
          />
          <ContactCard
            icon="shield"
            title="Grievance Officer"
            line={`If support hasn’t solved it, write to our Grievance Officer. We acknowledge every complaint within ${officer.acknowledgeWithin} and resolve it within one month.`}
            detail={
              <>
                {officer.name}, {officer.email}, {officer.hours}. <Slot>Designation and phone</Slot>
              </>
            }
            action={{ label: 'Write to the officer', href: `mailto:${officer.email}` }}
          />
        </div>
      </PageSection>
      <PageSection tone="white" label="company-title">
        <CompanyFacts
          rows={[
            ['Legal name', COMPANY.legalName],
            ['Registered address', COMPANY.address],
            ['CIN or LLPIN', <Slot key="cin">If a company or LLP</Slot>],
            ['GSTIN', <Slot key="gst">If registered</Slot>],
            ['Your data', `Requests about your data: ${SUPPORT_EMAIL}`],
            ['In the app', 'Tap Report under an Rx answer, or on a recall card.'],
          ]}
        />
      </PageSection>
    </SiteShell>
  );
}
