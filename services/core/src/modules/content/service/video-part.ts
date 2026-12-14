import { type ImportVideoBody, type ImportVideoPart, VIDEO_PART_PROVIDERS } from '@skillrx/contracts';
import type { MediaRecord } from '../domain/media';

/** The length a part's import may state: YouTube plays exactly the range; Stream measures its cut and may round. */
const STREAM_PART_SLACK_SECONDS = 2;

/**
 * Why a part (R1-105, ADR-0027) cannot be taken from `source` as the body asks, one line per problem with its path;
 * empty when it can. A part is the same work as its lecture: same host, same licence, origin and credit.
 */
export function partProblems(body: ImportVideoBody, part: ImportVideoPart, source: MediaRecord | null): Array<{ path: string; message: string }> {
  if (!source || source.kind !== 'video') return [{ path: 'part.of', message: `no video "${part.of}" in the library; import the whole lecture first` }];
  if (source.part) return [{ path: 'part.of', message: `"${part.of}" is itself a part; take the part from its lecture "${source.part.of}"` }];
  if (source.status !== 'ready') return [{ path: 'part.of', message: `"${part.of}" is ${source.status} on its host; a part is taken from a ready video` }];
  const out: Array<{ path: string; message: string }> = [];
  if (!VIDEO_PART_PROVIDERS.includes(source.provider!)) out.push({ path: 'part.of', message: `"${part.of}" is on ${source.provider}, which cannot cut a part; cut it there and import the clip as its own video` });
  if (body.provider !== source.provider) out.push({ path: 'provider', message: `"${part.of}" is on ${source.provider}; its part is too` });
  const sourceSec = source.durationSec ?? 0;
  if (part.to > sourceSec) out.push({ path: 'part.to', message: `"${part.of}" is ${sourceSec} s long` });
  const length = part.to - part.from;
  const slack = source.provider === 'youtube' ? 0 : STREAM_PART_SLACK_SECONDS;
  if (Math.abs(body.durationSec - length) > slack) out.push({ path: 'durationSec', message: `the part runs ${length} s (from ${part.from} s to ${part.to} s)` });
  const s = source.provenance;
  const b = body.source;
  if (b.licence !== s.licence || b.origin !== s.origin || b.credit !== s.credit || b.agreement !== s.agreement || b.author !== s.author)
    out.push({ path: 'source', message: `a part keeps its lecture's source: origin ${s.origin}, licence ${s.licence}${s.agreement ? ` (agreement ${s.agreement})` : ''}, author ${s.author ? `"${s.author}"` : 'none'}, credit "${s.credit}"` });
  return out;
}

/** The name a Stream cut carries on the host, so a retry after a lost reply finds it instead of cutting again. */
export const clipName = (id: string, sha256: string): string => `skillrx:${id}:${sha256.slice(0, 16)}`;
/** The name of a cut made again after `failedRef` failed to encode: its own name, so a retry adopts this cut, not the failed one. */
export const recutName = (id: string, sha256: string, failedRef: string): string => `${clipName(id, sha256)}:after-${failedRef.slice(0, 8)}`;
