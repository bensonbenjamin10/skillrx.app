import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { LegalPage } from '../components/LegalPage';
import { readConfig } from '../config';
import { apiSource } from '../data/api-source';
import { pageMetadata } from '../seo/metadata';
import { appOrigin, legalDoc } from './source';
import { signedInHint } from '../session-hint';

const DESCRIPTION: Record<string, string> = {
  '/privacy': 'What SkillRx collects, why, who else sees it, and what you can do about it.',
};

/** A legal page's metadata: its own title; kept out of search while the app's page asks that (R1-58). */
export async function legalMetadata(path: string, file: string): Promise<Metadata> {
  const config = readConfig();
  const doc = await legalDoc(config.appUrl, config.siteUrl, file);
  const title = doc?.title ?? 'Legal';
  const meta = pageMetadata({ title: `${title}: SkillRx`, description: DESCRIPTION[path] ?? `${title} for SkillRx.`, path });
  return doc?.noindex || !doc ? { ...meta, robots: { index: false, follow: true } } : meta;
}

/** The page, or the app's own page when the text could not be read whole (never a partial page). */
export async function legalPage(path: string, file: string, missing: 'app' | 'notFound' = 'app') {
  const config = readConfig();
  const doc = await legalDoc(config.appUrl, config.siteUrl, file);
  if (!doc) {
    // Only to an app that is not this site: a missing or wrong SKILLRX_APP_URL must never send a visitor round in a loop.
    const app = missing === 'app' ? appOrigin(config.appUrl, config.siteUrl, (await headers()).get('host')) : null;
    if (!app) notFound();
    redirect(`${app}${path}`);
  }
  return <LegalPage config={config} source={apiSource(config.apiUrl)} now={new Date()} doc={doc} signedIn={await signedInHint()} />;
}
