import type { Metadata } from 'next';
import { connection } from 'next/server';
import { NotFoundPage } from '../src/components/NotFoundPage';
import { readConfig } from '../src/config';
import { apiSource } from '../src/data/api-source';

export const metadata: Metadata = { title: 'Page not found: SkillRx' };

/** Rendered per request like every page: built ahead of time, it would bake in the build's settings, not the server's. */
export default async function NotFound() {
  await connection();
  const config = readConfig();
  return <NotFoundPage config={config} source={apiSource(config.apiUrl)} now={new Date()} />;
}
