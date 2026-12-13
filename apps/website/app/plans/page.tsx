import type { Metadata } from 'next';
import { PlansPage } from '../../src/components/PlansPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Plans: SkillRx' };

export default function Page() {
  const config = readConfig();
  return <PlansPage config={config} source={apiSource(config.apiUrl)} now={new Date()} />;
}
