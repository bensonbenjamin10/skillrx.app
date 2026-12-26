import type { Metadata } from 'next';
import { UpdatesPage } from '../../src/components/updates/UpdatesPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { pageMetadata } from '../../src/seo/metadata';
import { signedInHint } from '../../src/session-hint';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: 'Daily updates: SkillRx',
  description: 'New guidelines, trials and approvals that change practice, each checked by a doctor against the original.',
  path: '/updates',
});

export default async function Page() {
  const config = readConfig();
  return <UpdatesPage config={config} updates={await apiSource(config.apiUrl).updates()} now={new Date()} signedIn={await signedInHint()} />;
}
