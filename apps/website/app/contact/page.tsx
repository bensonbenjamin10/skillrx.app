import type { Metadata } from 'next';
import { ContactPage } from '../../src/components/ContactPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { pageMetadata } from '../../src/seo/metadata';
import { signedInHint } from '../../src/session-hint';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: 'Contact and support: SkillRx',
  description: 'Write to SkillRx about your account, a payment or a note.',
  path: '/contact',
});

export default async function Page() {
  const config = readConfig();
  return <ContactPage config={config} source={apiSource(config.apiUrl)} now={new Date()} signedIn={await signedInHint()} />;
}
