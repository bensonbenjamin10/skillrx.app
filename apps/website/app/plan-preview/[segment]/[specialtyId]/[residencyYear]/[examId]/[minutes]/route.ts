import { readConfig } from '../../../../../../../src/config';
import { apiSource } from '../../../../../../../src/data/api-source';
import { previewAnswer } from '../../../../../../../src/data/preview-route';

/** The plan card's one door (ADR-0020 §2); the logic and its tests are in src/data/preview-route.ts. Never indexed. */
export async function GET(_req: Request, ctx: { params: Promise<Record<string, string>> }) {
  const answer = await previewAnswer(await ctx.params, apiSource(readConfig().apiUrl));
  return Response.json(answer.body, {
    status: answer.status,
    headers: { 'cache-control': answer.status === 200 ? 'public, max-age=300' : 'no-store', 'x-robots-tag': 'noindex' },
  });
}
