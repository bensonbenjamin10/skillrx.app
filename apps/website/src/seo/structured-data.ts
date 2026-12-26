import { COMPANY, type PublicUpdate, SUPPORT_EMAIL } from '@skillrx/contracts';
import { sitePaths } from '../config';
import type { FaqAnswer } from '../data/faq';
import { HOME_META } from './metadata';

/**
 * Structured data (schema.org JSON-LD) for search engines and AI answer engines. Facts only, each one already shown on
 * the site: no prices (they are placeholders until Benson sets the launch prices), no doctor names (D-61), no claim the
 * page does not make.
 */
export type JsonLdObject = { '@context': 'https://schema.org'; '@type': string } & Record<string, unknown>;

const DESCRIPTION = HOME_META.description;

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
export function faqPage(items: readonly FaqAnswer[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
}

/** A daily update as search engines read it. The doctor who checked it is not named (D-61). */
export function articleOf(siteUrl: string, u: PublicUpdate): JsonLdObject {
  const publisher = { '@id': `${siteUrl}/#organization` };
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: u.title,
    description: u.summary,
    url: `${siteUrl}${sitePaths.updates}/${u.slug}`,
    datePublished: u.publishedAt,
    dateModified: u.corrections[0]?.at ?? u.publishedAt,
    inLanguage: 'en-IN',
    author: publisher,
    publisher,
    citation: { '@type': 'CreativeWork', name: u.source.title, url: u.source.url, datePublished: u.source.publishedOn },
  };
}

/**
 * JSON for a <script> tag: `<` is escaped so no text inside can close the tag (an answer or a name with "</script>"
 * stays data).
 */
export const scriptJson = (data: JsonLdObject | readonly JsonLdObject[]) => JSON.stringify(data).replace(/</g, '\\u003c');
