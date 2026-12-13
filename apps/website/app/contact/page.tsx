import type { Metadata } from 'next';
import { ContactPage } from '../../src/components/ContactPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Contact and support: SkillRx' };

export default function Page() {
  const config = readConfig();
  return <ContactPage config={config} source={apiSource(config.apiUrl)} now={new Date()} />;
}
