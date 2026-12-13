import type { Metadata } from 'next';
import { ContactPage } from '../../src/components/ContactPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact and support: SkillRx',
  description: 'Write to SkillRx about your account, a payment or a note.',
  alternates: { canonical: '/contact' },
  openGraph: { siteName: 'SkillRx', type: 'website', locale: 'en_IN', title: 'Contact and support: SkillRx', description: 'Write to SkillRx about your account, a payment or a note.', url: '/contact' },
};

export default function Page() {
  const config = readConfig();
  return <ContactPage config={config} source={apiSource(config.apiUrl)} now={new Date()} />;
}
