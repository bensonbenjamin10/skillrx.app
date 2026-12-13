import { PublicPreviewParams } from '@skillrx/contracts';
import { readConfig } from '../../../../../../../src/config';
import { apiSource } from '../../../../../../../src/data/api-source';

/**
 * The plan card's one door to the API (ADR-0020: the browser never calls the API itself). It takes the same five
 * places as GET /v1/public/path-preview/..., reads it through the site's cached source and answers the plan, or 502
 * when the API cannot give one. Public and cacheable for five minutes, like the API's own answer.
 */
export async function GET(_req: Request, ctx: { params: Promise<Record<string, string>> }) {
  const parsed = PublicPreviewParams.safeParse(await ctx.params);
  if (!parsed.success) return Response.json({ error: 'VALIDATION_FAILED' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  const preview = await apiSource(readConfig().apiUrl).pathPreview(parsed.data);
  if (!preview) return Response.json({ error: 'UNAVAILABLE' }, { status: 502, headers: { 'cache-control': 'no-store' } });
  return Response.json(preview, { headers: { 'cache-control': 'public, max-age=300' } });
}
