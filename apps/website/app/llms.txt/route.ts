import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { freeMinutesOf } from '../../src/data/source';
import { llmsText } from '../../src/seo/llms';

const firstSentence = (s: string) => s.match(/^[^.]*\./)?.[0] ?? s;

export const dynamic = 'force-dynamic';

/** What SkillRx is, for AI assistants (src/seo/llms.ts). Indexing still follows robots.txt and X-Robots-Tag. */
export async function GET() {
  const config = readConfig();
  const source = apiSource(config.apiUrl);
  const [plans, preview] = await Promise.all([source.plans(), source.pathPreview()]);
  const body = llmsText({
    siteUrl: config.siteUrl,
    appUrl: config.appUrl,
    freeMinutes: freeMinutesOf(plans),
    // The server's first sentence only ("5 Medicine notes are live now."); the rest speaks to the plan on the card.
    liveLine: preview && preview.live.count > 0 ? firstSentence(preview.live.line) : null,
  });
  return new Response(body, { headers: { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
