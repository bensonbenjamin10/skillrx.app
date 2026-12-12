import { MEDIA_BLOCK_TYPES, type TopicDocument } from '@skillrx/contracts';

/**
 * The canonical text of a document: object keys sorted at every level, undefined left out, no whitespace. Two
 * documents that mean the same thing have the same canonical text, so the same hash: a retry is recognised, and the
 * hash a reviewer signs off does not depend on key order or on how Postgres stores jsonb.
 */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? 'null' : canonicalJson(v))).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`;
}

/**
 * Block ids a new version keeps, adds and removes against the live one. Ink, saves and progress anchor to block ids,
 * so an editor revising a block keeps its id; a removed id orphans whatever was anchored to it.
 */
export function blockIdChanges(next: TopicDocument, live: TopicDocument | null): { kept: string[]; added: string[]; removed: string[] } {
  const before = new Set(live?.blocks.map((b) => b.id) ?? []);
  const now = next.blocks.map((b) => b.id);
  const nowSet = new Set(now);
  return {
    kept: now.filter((id) => before.has(id)),
    added: now.filter((id) => !before.has(id)),
    removed: [...before].filter((id) => !nowSet.has(id)),
  };
}

export interface StabilityIssue {
  path: string;
  message: string;
}

/**
 * What a new version may not change about an id the published version had: a kept block keeps its type (ink and
 * saves on a paragraph must not land on a table), and a kept question keeps its answer and option keys (attempts
 * recorded against "B" must still mean the same option). Paths point into `next`.
 */
export function keptIdIssues(next: TopicDocument, published: TopicDocument | null): StabilityIssue[] {
  if (!published) return [];
  const out: StabilityIssue[] = [];
  const blocks = new Map(published.blocks.map((b) => [b.id, b] as const));
  next.blocks.forEach((b, i) => {
    const was = blocks.get(b.id);
    if (was && was.type !== b.type)
      out.push({ path: `blocks.${i}.type`, message: `block "${b.id}" was a ${was.type}; a kept id keeps its type (give the ${b.type} a new id)` });
  });
  const questions = new Map(published.questions.map((q) => [q.id, q] as const));
  next.questions.forEach((q, i) => {
    const was = questions.get(q.id);
    if (!was) return;
    if (was.correct !== q.correct)
      out.push({ path: `questions.${i}.correct`, message: `question "${q.id}" was answered ${was.correct}; a changed answer needs a new question id` });
    const keys = (x: typeof q) => x.options.map((o) => o.key).join(',');
    if (keys(was) !== keys(q))
      out.push({ path: `questions.${i}.options`, message: `question "${q.id}" had options ${keys(was)}; changed options need a new question id` });
  });
  return out;
}

/**
 * Removing a block orphans whatever learners anchored to it, so publish needs the removed ids listed back exactly
 * (`acceptRemovedBlockIds`): a confirmation that the reviewer saw what goes, not a guess.
 */
export function removedIdIssues(removed: readonly string[], accepted: readonly string[] | undefined): StabilityIssue[] {
  const want = [...new Set(removed)].sort();
  const got = [...new Set(accepted ?? [])].sort();
  if (want.join(',') === got.join(',')) return [];
  const missing = want.filter((id) => !got.includes(id));
  const extra = got.filter((id) => !want.includes(id));
  const parts = [
    missing.length ? `this version removes ${missing.map((id) => `"${id}"`).join(', ')}, which learners may have anchored to; list it to confirm` : '',
    extra.length ? `${extra.map((id) => `"${id}"`).join(', ')} ${extra.length > 1 ? 'are' : 'is'} not removed` : '',
  ].filter(Boolean);
  return [{ path: 'acceptRemovedBlockIds', message: `list exactly the removed block ids: ${parts.join('; ')}` }];
}

/**
 * What publish refuses about media (ADR-0008 §1, §11): a media slot is a draft's plan, never something learners see;
 * and media blocks need the media library (`content.media`, its pins and the reader's media views), which is not
 * built yet, so until it is no version with media can go live. A draft may hold both.
 */
export function publishMediaIssues(doc: TopicDocument): StabilityIssue[] {
  const media = new Set<string>(MEDIA_BLOCK_TYPES);
  return doc.blocks.flatMap((b, i) => {
    if (b.type === 'media-slot') return [{ path: `blocks.${i}`, message: `"${b.id}" is a media slot (${b.wants}: ${b.teaches}); replace it with the ${b.wants} or remove it before sign-off` }];
    if (media.has(b.type)) return [{ path: `blocks.${i}`, message: `"${b.id}" is a ${b.type}; media cannot go live until the media library is built (ADR-0008 §4)` }];
    return [];
  });
}
