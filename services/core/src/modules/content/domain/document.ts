import type { TopicDocument } from '@skillrx/contracts';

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
