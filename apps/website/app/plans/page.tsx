import type { Metadata } from 'next';
import { PlansPage } from '../../src/components/PlansPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { pageMetadata } from '../../src/seo/metadata';
import { signedInHint } from '../../src/session-hint';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: 'Plans: SkillRx',
  description: 'Start free and read every day. A plan takes the daily reading limit away.',
  path: '/plans',
});

export default async function Page() {
  const config = readConfig();
  return <PlansPage config={config} source={apiSource(config.apiUrl)} now={new Date()} signedIn={await signedInHint()} />;
}
