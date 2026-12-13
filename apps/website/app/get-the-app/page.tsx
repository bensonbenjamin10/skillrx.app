import type { Metadata } from 'next';
import { GetAppPage } from '../../src/components/GetAppPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Get the app: SkillRx' };

export default function Page() {
  const config = readConfig();
  return <GetAppPage config={config} source={apiSource(config.apiUrl)} now={new Date()} />;
}
