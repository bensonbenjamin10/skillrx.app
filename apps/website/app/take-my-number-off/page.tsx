import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TakeOffPage } from '../../src/components/TakeOffPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { pageMetadata } from '../../src/seo/metadata';
import { signedInHint } from '../../src/session-hint';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Take my number off: SkillRx',
    description: 'Take your number off every “Tell me when it opens” list. No message is sent.',
    path: '/take-my-number-off',
  }),
  robots: { index: false, follow: false },
};

export default async function Page() {
  const config = readConfig();
  if (!config.waitlist) notFound();
  return <TakeOffPage config={config} source={apiSource(config.apiUrl)} now={new Date()} signedIn={await signedInHint()} />;
}
