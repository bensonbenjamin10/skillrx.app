import { COMPANY, SUPPORT_EMAIL } from '@skillrx/contracts';
import type { FaqItem } from '../data/faq';

/**
 * Structured data (schema.org JSON-LD) for search engines and AI answer engines. Facts only, each one already shown on
 * the site: no prices (they are placeholders until Benson sets the launch prices), no doctor names (D-61), no claim the
 * page does not make.
 */
export type JsonLdObject = { '@context': 'https://schema.org'; '@type': string } & Record<string, unknown>;

const DESCRIPTION =
  'SkillRx lays the standard textbook of your specialty across the days you have left, one short note a night. Rx reads it with you.';

export function organization(siteUrl: string): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: 'SkillRx',
    legalName: COMPANY.legalName,
    url: `${siteUrl}/`,
    logo: `${siteUrl}/icon.svg`,
    email: SUPPORT_EMAIL,
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SUPPORT_EMAIL, availableLanguage: 'en' },
  };
}

export function website(siteUrl: string): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: 'SkillRx',
    url: `${siteUrl}/`,
    description: DESCRIPTION,
    inLanguage: 'en-IN',
    publisher: { '@id': `${siteUrl}/#organization` },
  };
}

/** The questions a page shows, word for word, so the markup never says more than the page. */
export function faqPage(items: readonly FaqItem[], freeMinutes: number | null): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer({ freeMinutes }) },
    })),
  };
}

/**
 * JSON for a <script> tag: `<` is escaped so no text inside can close the tag (an answer or a name with "</script>"
 * stays data).
 */
export const scriptJson = (data: JsonLdObject | readonly JsonLdObject[]) => JSON.stringify(data).replace(/</g, '\\u003c');
