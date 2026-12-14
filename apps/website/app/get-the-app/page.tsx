import type { Metadata } from 'next';
import { GetAppPage } from '../../src/components/GetAppPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { pageMetadata } from '../../src/seo/metadata';
import { signedInHint } from '../../src/session-hint';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: 'Get the app: SkillRx',
  description: 'SkillRx runs in your browser on phone, tablet and computer. Nothing to download.',
  path: '/get-the-app',
});

export default async function Page() {
  const config = readConfig();
  return <GetAppPage config={config} source={apiSource(config.apiUrl)} now={new Date()} signedIn={await signedInHint()} />;
}
