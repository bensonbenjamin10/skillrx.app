import type { Metadata } from 'next';
import { NotesPage } from '../../src/components/notes/NotesPage';
import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { pageMetadata } from '../../src/seo/metadata';
import { signedInHint } from '../../src/session-hint';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: 'All notes: SkillRx',
  description: 'Every live SkillRx note by name, with its reading time. Search by the short name you use on the ward.',
  path: '/notes',
});

export default async function Page() {
  const config = readConfig();
  return <NotesPage config={config} notes={await apiSource(config.apiUrl).notes()} now={new Date()} signedIn={await signedInHint()} />;
}
