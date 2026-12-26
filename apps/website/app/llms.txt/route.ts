import { readConfig } from '../../src/config';
import { apiSource } from '../../src/data/api-source';
import { liveNotes, readySpecialties } from '../../src/data/plan-view';
import { freeMinutesOf } from '../../src/data/source';
import { llmsText } from '../../src/seo/llms';

export const dynamic = 'force-dynamic';

/** What SkillRx is, for AI assistants (src/seo/llms.ts). Indexing still follows robots.txt and X-Robots-Tag. */
export async function GET() {
  const config = readConfig();
  const source = apiSource(config.apiUrl);
  const [plans, preview] = await Promise.all([source.plans(), source.pathPreview()]);
  const count = liveNotes(preview);
  const body = llmsText({
    siteUrl: config.siteUrl,
    appUrl: config.appUrl,
    freeMinutes: freeMinutesOf(plans),
    live: preview && count ? { count, subjects: readySpecialties(preview).map((s) => s.name) } : null,
  });
  return new Response(body, { headers: { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
