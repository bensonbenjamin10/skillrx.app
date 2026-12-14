import type { Metadata } from 'next';
import { connection } from 'next/server';
import { NotFoundPage } from '../src/components/NotFoundPage';
import { readConfig } from '../src/config';
import { apiSource } from '../src/data/api-source';
import { signedInHint } from '../src/session-hint';

// No canonical and never indexed: a missing page is not a page (review of PR 97, M1).
export const metadata: Metadata = { title: 'Page not found: SkillRx', robots: { index: false, follow: true } };

/** Rendered per request like every page: built ahead of time, it would bake in the build's settings, not the server's. */
export default async function NotFound() {
  await connection();
  const config = readConfig();
  return <NotFoundPage config={config} source={apiSource(config.apiUrl)} now={new Date()} signedIn={await signedInHint()} />;
}
