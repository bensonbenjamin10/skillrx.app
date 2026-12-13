import type { Metadata } from 'next';
import { HomePage } from '../src/components/HomePage';
import { readConfig } from '../src/config';
import { apiSource } from '../src/data/api-source';
import { HOME_META, pageMetadata } from '../src/seo/metadata';
import { signedInHint } from '../src/session-hint';

// Rendered on the server for each request; the API reads inside are cached for five minutes (src/data/api-source.ts).
export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata(HOME_META);

export default async function Page() {
  const config = readConfig();
  return <HomePage config={config} source={apiSource(config.apiUrl)} now={new Date()} signedIn={await signedInHint()} />;
}
