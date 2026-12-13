import type { Metadata } from 'next';
import { GetAppPage } from '../../src/components/GetAppPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Get the app: SkillRx',
  description: 'SkillRx runs in your browser on phone, tablet and computer. Nothing to download.',
  alternates: { canonical: '/get-the-app' },
  openGraph: { siteName: 'SkillRx', type: 'website', locale: 'en_IN', title: 'Get the app: SkillRx', description: 'SkillRx runs in your browser on phone, tablet and computer. Nothing to download.', url: '/get-the-app' },
};

export default function Page() {
  const config = readConfig();
  return <GetAppPage config={config} source={apiSource(config.apiUrl)} now={new Date()} />;
}
