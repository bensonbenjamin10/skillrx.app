import { HomePage } from '../src/components/HomePage';
import { readConfig } from '../src/config';
import { apiSource } from '../src/data/api-source';

// Rendered on the server for each request; the API reads inside are cached for five minutes (src/data/api-source.ts).
export const dynamic = 'force-dynamic';

export default function Page() {
  const config = readConfig();
  return <HomePage config={config} source={apiSource(config.apiUrl)} now={new Date()} />;
}
